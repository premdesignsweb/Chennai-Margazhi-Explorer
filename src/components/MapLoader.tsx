"use client";
import dynamic from "next/dynamic";
import { Skeleton } from "./ui";
import type { MapVenue } from "./MapView";

// Leaflet touches `window`, so the map loads only in the browser and never blocks the first paint.
const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: () => <Skeleton className="h-[420px] w-full" /> });
export default function MapLoader(props: { venues: MapVenue[]; height?: number }) { return <MapView {...props} />; }
