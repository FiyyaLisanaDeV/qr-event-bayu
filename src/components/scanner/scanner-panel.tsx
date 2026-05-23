"use client";

import { useEffect, useRef, useState } from "react";
import {
  addPendingCheckin,
  findGuestByQrToken,
  getPendingCheckins,
  markGuestCheckedInLocally,
} from "@/lib/indexeddb";

type ScannerPanelProps = {
  eventId: string;
  userId: string;
};

type ValidatedGuest = {
  id: string;
  name: string;
  category: string;
  tableNumber: string | null;
  companionAllowed: number;
  rsvpStatus: string;
  checkinStatus: string;
  qrToken: string;
  lastCheckin: {
    checkedInAt: string;
    gateName: string | null;
    deviceId: string | null;
  } | null;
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

export function ScannerPanel({ eventId, userId }: ScannerPanelProps) {
  const scannerRef = useRef<ScannerInstance | null>(null);
  const [token, setToken] = useState("");
  const [guest, setGuest] = useState<ValidatedGuest | null>(null);
  const [gateName, setGateName] = useState("Gate 1");
  const [deviceId] = useState(getInitialDeviceId);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    queueMicrotask(() => {
      refreshPendingCount();
    });

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      scannerRef.current?.stop().catch(() => undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function refreshPendingCount() {
    const pending = await getPendingCheckins(eventId);
    setPendingSyncCount(pending.length);
  }

  async function validateToken(rawToken = token) {
    const qrToken = rawToken.trim();

    if (!qrToken) {
      setError("QR token is required.");
      return;
    }

    setError("");
    setStatus(isOnline ? "Validating QR online..." : "Validating QR offline...");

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
        lastCheckin: null,
      });
      setToken(qrToken);
      setStatus("QR validated offline.");
      return;
    }

    const params = new URLSearchParams({
      eventId,
      token: qrToken,
    });
    const response = await fetch(`/api/qr/validate?${params.toString()}`);
    const result = (await response.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
      data?: ValidatedGuest;
    } | null;

    if (!response.ok || !result?.ok || !result.data) {
      setGuest(null);
      setStatus("");
      setError(result?.error ?? "Invalid QR token.");
      return;
    }

    setGuest(result.data);
    setToken(qrToken);
    setStatus("QR validated.");
  }

  async function checkInGuest() {
    if (!guest) {
      return;
    }

    setIsCheckingIn(true);
    setError("");
    setStatus(isOnline ? "Checking in guest online..." : "Saving offline check-in...");

    if (!isOnline) {
      if (guest.checkinStatus === "CHECKED_IN") {
        setError("Guest already checked in on this device.");
        setStatus("");
        setIsCheckingIn(false);
        return;
      }

      await markGuestCheckedInLocally(eventId, guest.id);
      await addPendingCheckin({
        localCheckinId: `local_${crypto.randomUUID()}`,
        eventId,
        guestId: guest.id,
        qrToken: guest.qrToken,
        checkedInAt: new Date().toISOString(),
        scannedById: userId,
        gateName,
        deviceId,
        syncStatus: "PENDING",
      });
      await refreshPendingCount();
      setGuest({
        ...guest,
        checkinStatus: "CHECKED_IN",
      });
      setStatus("Offline check-in saved. Sync when online.");
      setIsCheckingIn(false);
      return;
    }

    const response = await fetch("/api/checkins", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        eventId,
        qrToken: guest.qrToken,
        gateName,
        deviceId,
      }),
    });
    const result = (await response.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
      data?: { guest?: ValidatedGuest };
    } | null;

    setIsCheckingIn(false);

    if (!response.ok || !result?.ok) {
      setError(result?.error ?? "Check-in failed.");
      setStatus("");
      return;
    }

    setGuest({
      ...guest,
      checkinStatus: "CHECKED_IN",
      lastCheckin: {
        checkedInAt: new Date().toISOString(),
        gateName,
        deviceId,
      },
    });
    setStatus("Guest checked in.");
  }

  async function startCamera() {
    setIsStartingCamera(true);
    setError("");

    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode("qr-reader") as ScannerInstance;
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
    <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div
          id="qr-reader"
          className="min-h-80 overflow-hidden rounded-md border border-dashed border-slate-300 bg-slate-50"
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            className="inline-flex h-10 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
            onClick={isCameraActive ? stopCamera : startCamera}
            disabled={isStartingCamera}
          >
            {isStartingCamera
              ? "Starting..."
              : isCameraActive
                ? "Stop camera"
                : "Start camera"}
          </button>
        </div>
      </div>
      <aside className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Mode</span>
            <span
              className={
                isOnline
                  ? "rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700"
                  : "rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700"
              }
            >
              {isOnline ? "Online" : "Offline"}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Pending sync
            </span>
            <span className="text-lg font-semibold">{pendingSyncCount}</span>
          </div>
        </div>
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
              placeholder="Gate name"
              value={gateName}
              onChange={(event) => setGateName(event.target.value)}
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
                <dt className="text-slate-500">Companion</dt>
                <dd className="font-medium">{guest.companionAllowed}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">RSVP</dt>
                <dd className="font-medium">{guest.rsvpStatus}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Check-in</dt>
                <dd className="font-medium">{guest.checkinStatus}</dd>
              </div>
            </dl>
            {guest.lastCheckin ? (
              <p className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
                Already checked in at{" "}
                {new Date(guest.lastCheckin.checkedInAt).toLocaleString()}.
              </p>
            ) : null}
            <button
              className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-md bg-emerald-600 px-4 text-base font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
              type="button"
              onClick={checkInGuest}
              disabled={guest.checkinStatus === "CHECKED_IN" || isCheckingIn}
            >
              {isCheckingIn ? "Checking in..." : "Check in"}
            </button>
          </div>
        ) : null}
      </aside>
    </section>
  );
}
