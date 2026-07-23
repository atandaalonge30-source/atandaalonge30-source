"use client";

import { MapContainer, TileLayer, Marker, Polyline, Popup } from "react-leaflet";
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

const CAMPUS_CENTER = [6.5275, 3.383];

export default function OverviewMap({ shuttles, routes, onSelectShuttle, height = 320 }) {
  return (
    <div style={{ height }} className="rounded-card overflow-hidden border border-line">
      <MapContainer center={CAMPUS_CENTER} zoom={15} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {routes.map((route) => (
          <Polyline
            key={route.id}
            positions={route.path.map((p) => [p.lat, p.lng])}
            pathOptions={{ color: route.color, weight: 3 }}
          />
        ))}
        {routes.flatMap((route) =>
          route.stops.map((stop) => (
            <Marker key={stop.id} position={[stop.lat, stop.lng]} icon={stopIcon()}>
              <Popup>{stop.name}</Popup>
            </Marker>
          ))
        )}
        {shuttles.map((shuttle) => (
          <Marker
            key={shuttle.id}
            position={[shuttle.currentLocation.lat, shuttle.currentLocation.lng]}
            icon={shuttleIcon()}
            eventHandlers={{ click: () => onSelectShuttle && onSelectShuttle(shuttle.id) }}
          >
            <Popup>
              <strong>{shuttle.name}</strong>
              <br />
              {shuttle.routeName}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
