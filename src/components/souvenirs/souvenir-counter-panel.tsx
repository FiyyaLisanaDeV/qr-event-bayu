"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  addPendingSouvenirRedemption,
  findGuestByQrToken,
  getPendingSouvenirRedemptions,
  markGuestSouvenirRedeemedLocally,
} from "@/lib/indexeddb";

type SouvenirCounterPanelProps = {
  eventId: string;
};

type SouvenirGuest = {
  id: string;
  name: string;
  category: string;
  tableNumber: string | null;
  companionAllowed: number;
  rsvpStatus: string;
  checkinStatus: string;
  qrToken: string;
  souvenirRedeemed: boolean;
  lastSouvenirRedemption: {
    redeemedAt: string;
    counterName: string | null;
    deviceId: string | null;
    scannedBy: {
      name: string;
    };
  } | null;
};

type SouvenirSummary = {
  event: {
    id: string;
    name: string;
  };
  totals: {
    totalGuests: number;
    redeemedCount: number;
    notRedeemedCount: number;
    redemptionRate: number;
  };
  latestRedemptions: {
    id: string;
    redeemedAt: string;
    counterName: string | null;
    guest: {
      name: string;
      category: string;
      tableNumber: string | null;
    };
    scannedBy: {
      name: string;
    };
  }[];
};

type ScannerInstance = {
  start: (
    cameraIdOrConfig: { facingMode: string },
    configuration: { fps: number; qrbox: { width: number; height: number } },
    qrCodeSuccessCallback: (decodedText: string) => void,
    qrCodeErrorCallback?: () => void,
  ) => Promise<unknown>;
  stop: () => Promise<unknown>;
  clear: () => unknown;
};

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);

  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot() {
  return navigator.onLine;
}

function getServerOnlineSnapshot() {
  return true;
}

function getInitialDeviceId() {
  if (typeof window === "undefined") {
    return "";
  }

  const savedDeviceId =
    window.localStorage.getItem("eventpass-device-id") ??
    `device-${crypto.randomUUID()}`;
  window.localStorage.setItem("eventpass-device-id", savedDeviceId);

  return savedDeviceId;
}

export function SouvenirCounterPanel({ eventId }: SouvenirCounterPanelProps) {
  const scannerRef = useRef<ScannerInstance | null>(null);
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    getServerOnlineSnapshot,
  );
  const [token, setToken] = useState("");
  const [guest, setGuest] = useState<SouvenirGuest | null>(null);
  const [summary, setSummary] = useState<SouvenirSummary | null>(null);
  const [counterName, setCounterName] = useState("Souvenir Counter 1");
  const [deviceId] = useState(getInitialDeviceId);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [pendingSouvenirCount, setPendingSouvenirCount] = useState(0);
  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isRedeeming, setIsRedeeming] = useState(false);

  useEffect(() => {
    refreshSummary();
    refreshPendingCount();

    return () => {
      scannerRef.current?.stop().catch(() => undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  async function refreshPendingCount() {
    const pending = await getPendingSouvenirRedemptions(eventId);
    setPendingSouvenirCount(pending.length);
  }

  async function refreshSummary() {
    const response = await fetch(`/api/events/${eventId}/souvenirs`);
    const result = (await response.json().catch(() => null)) as {
      ok?: boolean;
      data?: SouvenirSummary;
    } | null;

    if (response.ok && result?.ok && result.data) {
      setSummary(result.data);
    }
  }

  async function validateToken(rawToken = token) {
    const qrToken = rawToken.trim();

    if (!qrToken) {
      setError("QR token is required.");
      return;
    }

    setError("");
    setStatus(
      isOnline
        ? "Validating souvenir QR online..."
        : "Validating souvenir QR offline...",
    );

    if (!isOnline) {
      const offlineGuest = await findGuestByQrToken(eventId, qrToken);

      if (!offlineGuest) {
        setGuest(null);
        setStatus("");
        setError("QR token is not available in offline data.");
        return;
      }

      setGuest({
        id: offlineGuest.id,
        name: offlineGuest.name,
        category: offlineGuest.category,
        tableNumber: offlineGuest.tableNumber,
        companionAllowed: offlineGuest.companionAllowed,
        rsvpStatus: offlineGuest.rsvpStatus,
        checkinStatus: offlineGuest.checkinStatus,
        qrToken: offlineGuest.qrToken,
        souvenirRedeemed: offlineGuest.souvenirStatus === "REDEEMED",
        lastSouvenirRedemption: null,
      });
      setToken(qrToken);
      setStatus(
        offlineGuest.souvenirStatus === "REDEEMED"
          ? "Souvenir already redeemed on this device."
          : "QR validated offline. Souvenir can be queued.",
      );
      return;
    }

    const params = new URLSearchParams({
      eventId,
      token: qrToken,
    });
    const response = await fetch(`/api/souvenirs/validate?${params.toString()}`);
    const result = (await response.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
      data?: SouvenirGuest;
    } | null;

    if (!response.ok || !result?.ok || !result.data) {
      setGuest(null);
      setStatus("");
      setError(result?.error ?? "Invalid QR token.");
      return;
    }

    setGuest(result.data);
    setToken(qrToken);
    setStatus(
      result.data.souvenirRedeemed
        ? "Souvenir was already redeemed."
        : "QR valid. Souvenir can be redeemed.",
    );
  }

  async function redeemSouvenir() {
    if (!guest) {
      return;
    }

    setIsRedeeming(true);
    setError("");
    setStatus(isOnline ? "Redeeming souvenir..." : "Queueing souvenir offline...");

    if (!isOnline) {
      if (guest.souvenirRedeemed) {
        setError("Souvenir already redeemed on this device.");
        setStatus("");
        setIsRedeeming(false);
        return;
      }

      await markGuestSouvenirRedeemedLocally(eventId, guest.id);
      await addPendingSouvenirRedemption({
        localRedemptionId: `souvenir_${crypto.randomUUID()}`,
        eventId,
        guestId: guest.id,
        qrToken: guest.qrToken,
        redeemedAt: new Date().toISOString(),
        scannedById: "",
        counterName,
        deviceId,
        syncStatus: "PENDING",
      });
      await refreshPendingCount();
      setGuest({
        ...guest,
        souvenirRedeemed: true,
        lastSouvenirRedemption: {
          redeemedAt: new Date().toISOString(),
          counterName,
          deviceId,
          scannedBy: {
            name: "Local device",
          },
        },
      });
      setStatus("Offline souvenir redemption saved. Sync when online.");
      setIsRedeeming(false);
      return;
    }

    const response = await fetch("/api/souvenirs/redeem", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        eventId,
        qrToken: guest.qrToken,
        counterName,
        deviceId,
      }),
    });
    const result = (await response.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
    } | null;

    setIsRedeeming(false);

    if (!response.ok || !result?.ok) {
      setError(result?.error ?? "Souvenir redeem failed.");
      setStatus("");
      await validateToken(guest.qrToken);
      await refreshSummary();
      return;
    }

    setGuest({
      ...guest,
      souvenirRedeemed: true,
      lastSouvenirRedemption: {
        redeemedAt: new Date().toISOString(),
        counterName,
        deviceId,
        scannedBy: {
          name: "Current user",
        },
      },
    });
    setStatus("Souvenir redeemed.");
    await refreshSummary();
  }

  async function startCamera() {
    setIsStartingCamera(true);
    setError("");

    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode("souvenir-qr-reader") as ScannerInstance;
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: {
            width: 260,
            height: 260,
          },
        },
        (decodedText) => {
          validateToken(decodedText);
        },
      );
      setIsCameraActive(true);
    } catch (cameraError) {
      setError(
        cameraError instanceof Error
          ? cameraError.message
          : "Unable to start camera.",
      );
    } finally {
      setIsStartingCamera(false);
    }
  }

  async function stopCamera() {
    await scannerRef.current?.stop().catch(() => undefined);
    scannerRef.current?.clear();
    scannerRef.current = null;
    setIsCameraActive(false);
  }

  return (
    <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">Total guests</p>
            <p className="mt-2 text-2xl font-semibold">
              {summary?.totals.totalGuests ?? "-"}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">Souvenir redeemed</p>
            <p className="mt-2 text-2xl font-semibold">
              {summary?.totals.redeemedCount ?? "-"}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">Not redeemed</p>
            <p className="mt-2 text-2xl font-semibold">
              {summary?.totals.notRedeemedCount ?? "-"}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">Rate</p>
            <p className="mt-2 text-2xl font-semibold">
              {summary
                ? `${Math.round(summary.totals.redemptionRate * 100)}%`
                : "-"}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">Pending souvenir sync</p>
            <p className="mt-2 text-2xl font-semibold">
              {pendingSouvenirCount}
            </p>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div
            id="souvenir-qr-reader"
            className="min-h-80 overflow-hidden rounded-md border border-dashed border-slate-300 bg-slate-50"
          />
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className="inline-flex h-10 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              type="button"
              onClick={isCameraActive ? stopCamera : startCamera}
              disabled={isStartingCamera || !isOnline}
            >
              {isStartingCamera
                ? "Starting..."
                : isCameraActive
                  ? "Stop camera"
                  : "Start camera"}
            </button>
            {!isOnline ? (
              <span className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-700">
                Offline mode queues souvenir redemptions locally.
              </span>
            ) : null}
          </div>
        </div>
      </div>
      <aside className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-lg font-semibold">Manual token</h2>
          <div className="mt-4 space-y-3">
            <input
              className="h-10 w-full rounded-md border border-slate-300 px-3 font-mono text-sm"
              placeholder="Paste qrToken"
              value={token}
              onChange={(event) => setToken(event.target.value)}
            />
            <input
              className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
              placeholder="Counter name"
              value={counterName}
              onChange={(event) => setCounterName(event.target.value)}
            />
            <button
              className="inline-flex h-10 w-full items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
              type="button"
              onClick={() => validateToken()}
            >
              Validate token
            </button>
          </div>
        </div>
        {status ? (
          <p className="rounded-md bg-cyan-50 px-3 py-2 text-sm text-cyan-800">
            {status}
          </p>
        ) : null}
        {error ? (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        {guest ? (
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="text-xl font-semibold">{guest.name}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Category</dt>
                <dd className="font-medium">{guest.category}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Table</dt>
                <dd className="font-medium">{guest.tableNumber ?? "-"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Check-in</dt>
                <dd className="font-medium">{guest.checkinStatus}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Souvenir</dt>
                <dd className="font-medium">
                  {guest.souvenirRedeemed ? "REDEEMED" : "NOT_REDEEMED"}
                </dd>
              </div>
            </dl>
            {guest.lastSouvenirRedemption ? (
              <p className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
                Already redeemed at{" "}
                {new Date(
                  guest.lastSouvenirRedemption.redeemedAt,
                ).toLocaleString()}.
              </p>
            ) : null}
            <button
              className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-md bg-emerald-600 px-4 text-base font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
              type="button"
              onClick={redeemSouvenir}
              disabled={guest.souvenirRedeemed || isRedeeming}
            >
              {isRedeeming
                ? isOnline
                  ? "Redeeming..."
                  : "Queueing..."
                : isOnline
                  ? "Redeem souvenir"
                  : "Queue souvenir"}
            </button>
          </div>
        ) : null}
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-lg font-semibold">Latest redemptions</h2>
          <div className="mt-4 space-y-3">
            {summary?.latestRedemptions.length ? (
              summary.latestRedemptions.map((redemption) => (
                <div
                  className="rounded-md bg-slate-50 px-3 py-2 text-sm"
                  key={redemption.id}
                >
                  <p className="font-medium">{redemption.guest.name}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(redemption.redeemedAt).toLocaleString()} by{" "}
                    {redemption.scannedBy.name}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No souvenir redeemed yet.</p>
            )}
          </div>
        </div>
      </aside>
    </section>
  );
}
