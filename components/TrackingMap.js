"use client";

import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";

function shuttleIcon() {
  return L.divIcon({
    html: renderToStaticMarkup(<div className="shuttle-marker">🚌</div>),
    className: "",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

function stopIcon() {
  return L.divIcon({
    html: renderToStaticMarkup(<div className="stop-marker" />),
    className: "",
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });
}

function Recenter({ lat, lng }) {
  const map = useMap();
  const first = useRef(true);
  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: !first.current });
    first.current = false;
  }, [lat, lng, map]);
  return null;
}

export default function TrackingMap({ shuttle, route, height = 320 }) {
  const { lat, lng } = shuttle.currentLocation;

  return (
    <div style={{ height }} className="rounded-card overflow-hidden border border-line">
      <MapContainer center={[lat, lng]} zoom={16} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {route && (
          <Polyline positions={route.path.map((p) => [p.lat, p.lng])} pathOptions={{ color: route.color, weight: 3 }} />
        )}
        {route?.stops?.map((stop) => (
          <Marker key={stop.id} position={[stop.lat, stop.lng]} icon={stopIcon()}>
            <Popup>{stop.name}</Popup>
          </Marker>
        ))}
        <Marker position={[lat, lng]} icon={shuttleIcon()}>
          <Popup>{shuttle.name}</Popup>
        </Marker>
        <Recenter lat={lat} lng={lng} />
      </MapContainer>
    </div>
  );
}
