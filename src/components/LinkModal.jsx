import React, { useState, useEffect } from "react";
import L from "leaflet";

const LinkModal = ({ link, towers, onClose, onDelete, updateLink }) => {
  const [elevationProfile, setElevationProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  const fromTower = towers.find((t) => t.id === link.from);
  const toTower = towers.find((t) => t.id === link.to);

  const calculateLinkParams = () => {
    if (!fromTower || !toTower) return null;
    const from = L.latLng(fromTower.position.lat, fromTower.position.lng);
    const to = L.latLng(toTower.position.lat, toTower.position.lng);
    const distance = from.distanceTo(to); // in meter
    const c = 3e8; // light speed
    const f = link.frequency * 1e9; // Converting GHz to Hz
    const lambda = c / f; // wavelength in meters
    const d1 = distance / 2;
    const d2 = distance / 2;
    const maxFresnelRadius = Math.sqrt((lambda * d1 * d2) / (d1 + d2));

    return {
      distance,
      lambda,
      maxFresnelRadius,
    };
  };

  const params = calculateLinkParams();

  useEffect(() => {
    const fetchElevationProfile = async () => {
      if (!fromTower || !toTower || link.elevationProfile) return;

      setLoading(true);
      try {
        const numPoints = 10;
        const locations = [];

        for (let i = 0; i <= numPoints; i++) {
          const ratio = i / numPoints;
          const lat =
            fromTower.position.lat +
            (toTower.position.lat - fromTower.position.lat) * ratio;
          const lng =
            fromTower.position.lng +
            (toTower.position.lng - fromTower.position.lng) * ratio;
          locations.push(`${lat},${lng}`);
        }

        const response = await fetch(
          `https://api.open-elevation.com/api/v1/lookup?locations=${locations.join(
            "|"
          )}`
        );
        const data = await response.json();

        if (data.results) {
          const elevations = data.results.map((r) => r.elevation);
          const minElev = Math.min(...elevations);
          const maxElev = Math.max(...elevations);
          const avgElev =
            elevations.reduce((a, b) => a + b, 0) / elevations.length;

          const profile = {
            min: minElev,
            max: maxElev,
            avg: avgElev,
            points: elevations,
          };

          setElevationProfile(profile);
          updateLink(link.id, { elevationProfile: profile });
        }
      } catch (error) {
        console.error("Error fetching elevation profile:", error);
        setElevationProfile({ error: "Failed to fetch" });
      }
      setLoading(false);
    };

    fetchElevationProfile();
  }, [link, fromTower, toTower]);

  if (!fromTower || !toTower || !params) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-400 max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-sm">
        <div className="bg-black text-white px-4 py-3 border-b border-gray-400 flex justify-between items-center sticky top-0">
          <h2 className="text-lg font-normal">Link Information</h2>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-300 text-2xl font-normal"
          >
            ×
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div>
            <label className="block text-xs font-normal text-gray-600 mb-1 uppercase tracking-wide">
              From Tower:
            </label>
            <p className="text-sm text-gray-800 bg-gray-50 border border-gray-300 px-2 py-2 font-normal rounded-sm">
              {fromTower.name}
            </p>
          </div>

          <div>
            <label className="block text-xs font-normal text-gray-600 mb-1 uppercase tracking-wide">
              To Tower:
            </label>
            <p className="text-sm text-gray-800 bg-gray-50 border border-gray-300 px-2 py-2 font-normal rounded-sm">
              {toTower.name}
            </p>
          </div>

          <div>
            <label className="block text-xs font-normal text-gray-600 mb-1 uppercase tracking-wide">
              Frequency:
            </label>
            <p className="text-sm text-gray-700 bg-gray-50 border border-gray-300 px-2 py-2 rounded-sm">
              {link.frequency} GHz
            </p>
          </div>

          <div>
            <label className="block text-xs font-normal text-gray-600 mb-1 uppercase tracking-wide">
              Distance:
            </label>
            <p className="text-sm text-gray-700 bg-gray-50 border border-gray-300 px-2 py-2 rounded-sm">
              {(params.distance / 1000).toFixed(3)} km (
              {params.distance.toFixed(2)} m)
            </p>
          </div>

          <div>
            <label className="block text-xs font-normal text-gray-600 mb-1 uppercase tracking-wide">
              Wavelength (λ):
            </label>
            <p className="text-sm text-gray-700 bg-gray-50 border border-gray-300 px-2 py-2 rounded-sm">
              {(params.lambda * 100).toFixed(2)} cm ({params.lambda.toFixed(4)}{" "}
              m)
            </p>
          </div>

          <div>
            <label className="block text-xs font-normal text-gray-600 mb-1 uppercase tracking-wide">
              Max Fresnel Zone Radius (at midpoint):
            </label>
            <p className="text-sm text-gray-700 bg-gray-50 border border-gray-400 px-2 py-2 rounded-sm">
              {params.maxFresnelRadius.toFixed(2)} m
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Formula: r = √[(λ × d₁ × d₂) / (d₁ + d₂)]
            </p>
          </div>

          <div>
            <label className="block text-xs font-normal text-gray-600 mb-1 uppercase tracking-wide">
              Elevation Profile:
            </label>
            {loading ? (
              <p className="text-sm text-gray-700 bg-gray-50 border border-gray-300 px-2 py-2 rounded-sm">
                Loading terrain data...
              </p>
            ) : elevationProfile ? (
              elevationProfile.error ? (
                <p className="text-sm text-gray-700 bg-gray-50 border border-gray-300 px-2 py-2 rounded-sm">
                  {elevationProfile.error}
                </p>
              ) : (
                <div className="bg-gray-50 border border-gray-300 px-2 py-2 space-y-1 rounded-sm">
                  <p className="text-sm text-gray-700">
                    Min: {elevationProfile.min.toFixed(1)} m
                  </p>
                  <p className="text-sm text-gray-700">
                    Max: {elevationProfile.max.toFixed(1)} m
                  </p>
                  <p className="text-sm text-gray-700">
                    Avg: {elevationProfile.avg.toFixed(1)} m
                  </p>
                  <p className="text-sm text-gray-700">
                    Variation:{" "}
                    {(elevationProfile.max - elevationProfile.min).toFixed(1)} m
                  </p>
                </div>
              )
            ) : (
              <p className="text-sm text-gray-700 bg-gray-50 border border-gray-300 px-2 py-2 rounded-sm">
                No data available
              </p>
            )}
          </div>

          <div className="bg-gray-100 border border-gray-400 p-3 rounded-sm">
            <p className="text-xs text-gray-700">
              Note: The Fresnel zone is visualized on the map as an ellipse.
              Click on the link line to toggle the visualization.
            </p>
          </div>
        </div>

        <div className="bg-gray-50 border-t border-gray-300 px-4 py-3 flex justify-between sticky bottom-0">
          <button
            onClick={onDelete}
            className="px-3 py-2 bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 font-normal rounded-sm"
          >
            Delete Link
          </button>
          <button
            onClick={onClose}
            className="px-3 py-2 bg-black text-white border border-black hover:bg-gray-800 font-normal rounded-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default LinkModal;
