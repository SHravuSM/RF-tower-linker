import React, { useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  useMapEvents,
  Polyline,
  Circle,
  Tooltip,
  Marker,
  Polygon,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const MapClickHandler = ({ mode, onMapClick }) => {
  useMapEvents({
    click: (e) => {
      if (mode === "add") {
        onMapClick(e.latlng);
      }
    },
  });
  return null;
};

const TowerMarker = ({ tower, onClick, isLinking }) => {
  const createCustomIcon = () => {
    return L.divIcon({
      className: "custom-tower-marker",
      html: `<div class="tower-marker ${
        isLinking ? "selected" : ""
      }" style="width: 24px; height: 24px;"></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
  };

  return (
    <Marker
      position={[tower.position.lat, tower.position.lng]}
      icon={createCustomIcon()}
      eventHandlers={{
        click: () => onClick(tower),
      }}
    >
      <Tooltip permanent direction="top" offset={[0, -12]}>
        <div className="tower-label">
          {tower.name}
          <br />
          {tower.frequency} GHz
        </div>
      </Tooltip>
    </Marker>
  );
};

const FresnelZone = ({ link, towers }) => {
  const fromTower = towers.find((t) => t.id === link.from);
  const toTower = towers.find((t) => t.id === link.to);
  if (!fromTower || !toTower) return null;
  const calculateFresnelRadius = (frequency, distance) => {
    const c = 3e8; // speed of light in m/s
    const f = frequency * 1e9; // Convert GHz to Hz
    const lambda = c / f; // wavelength in meters
    const d1 = distance / 2; // distance to midpoint
    const d2 = distance / 2;
    const radius = Math.sqrt((lambda * d1 * d2) / (d1 + d2));
    return radius;
  };

  const createEllipse = () => {
    const from = L.latLng(fromTower.position.lat, fromTower.position.lng);
    const to = L.latLng(toTower.position.lat, toTower.position.lng);
    const distance = from.distanceTo(to);
    const maxRadius = calculateFresnelRadius(link.frequency, distance);
    const bearing = Math.atan2(
      toTower.position.lng - fromTower.position.lng,
      toTower.position.lat - fromTower.position.lat
    );

    const points = [];
    const numPoints = 50;
    for (let i = 0; i <= numPoints; i++) {
      const angle = (i / numPoints) * 2 * Math.PI;
      const a = distance / 2;
      const b = maxRadius;
      const x = a * Math.cos(angle);
      const y = b * Math.sin(angle);
      const rotatedX = x * Math.cos(bearing) - y * Math.sin(bearing);
      const rotatedY = x * Math.sin(bearing) + y * Math.cos(bearing);
      const centerLat = (fromTower.position.lat + toTower.position.lat) / 2;
      const centerLng = (fromTower.position.lng + toTower.position.lng) / 2;
      const latOffset = rotatedX / 111320; // 1 degree lat is almost equal to 111.32 km
      const lngOffset =
        rotatedY / (111320 * Math.cos((centerLat * Math.PI) / 180));
      points.push([centerLat + latOffset, centerLng + lngOffset]);
    }

    return { points, maxRadius };
  };

  const { points, maxRadius } = createEllipse();

  return (
    <Polygon
      positions={points}
      pathOptions={{
        color: "#fbbf24",
        fillColor: "#fef3c7",
        fillOpacity: 0.3,
        weight: 2,
      }}
    >
      <Tooltip>
        Fresnel Zone (Ellipse)
        <br />
        Max Radius: {maxRadius.toFixed(2)} m
      </Tooltip>
    </Polygon>
  );
};

const MapComponent = ({
  mode,
  towers,
  links,
  addTower,
  onTowerClick,
  onLinkClick,
  linkingTower,
  selectedLink,
}) => {
  const mapRef = useRef(null);

  const handleMapClick = (latlng) => {
    addTower(latlng);
  };

  const handleLinkLineClick = (link) => {
    onLinkClick(link);
  };

  useEffect(() => {
    if (mapRef.current) {
      towers.forEach((tower) => {});
    }
  }, [towers]);

  return (
    <MapContainer
      center={[12.9716, 77.5946]} // my city is currently Bangalore, so Bangalore coordinates as default
      zoom={13}
      className="h-full w-full"
      ref={mapRef}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapClickHandler mode={mode} onMapClick={handleMapClick} />

      {towers.map((tower) => (
        <TowerMarker
          key={tower.id}
          tower={tower}
          onClick={onTowerClick}
          isLinking={linkingTower?.id === tower.id}
        />
      ))}

      {links.map((link) => {
        const fromTower = towers.find((t) => t.id === link.from);
        const toTower = towers.find((t) => t.id === link.to);

        if (!fromTower || !toTower) return null;

        const positions = [
          [fromTower.position.lat, fromTower.position.lng],
          [toTower.position.lat, toTower.position.lng],
        ];

        return (
          <React.Fragment key={link.id}>
            <Polyline
              positions={positions}
              pathOptions={{
                color: "#3b82f6",
                weight: 3,
                opacity: 0.7,
              }}
              eventHandlers={{
                click: () => handleLinkLineClick(link),
              }}
            >
              <Tooltip>
                {fromTower.name} ↔ {toTower.name}
                <br />
                {link.frequency} GHz
              </Tooltip>
            </Polyline>

            {selectedLink?.id === link.id && (
              <FresnelZone link={link} towers={towers} />
            )}
          </React.Fragment>
        );
      })}
    </MapContainer>
  );
};

export default MapComponent;
