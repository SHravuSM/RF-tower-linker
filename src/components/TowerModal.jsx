import React, { useState, useEffect } from "react";

const TowerModal = ({ tower, onClose, onSave, onDelete }) => {
  const [name, setName] = useState(tower.name);
  const [frequency, setFrequency] = useState(tower.frequency);
  const [elevation, setElevation] = useState(tower.elevation);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch elevation data
    const fetchElevation = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `https://api.open-elevation.com/api/v1/lookup?locations=${tower.position.lat},${tower.position.lng}`
        );
        const data = await response.json();
        if (data.results && data.results[0]) {
          const elev = data.results[0].elevation;
          setElevation(elev);
        }
      } catch (error) {
        console.error("Error fetching elevation:", error);
        setElevation("N/A");
      }
      setLoading(false);
    };

    if (tower.elevation === null) {
      fetchElevation();
    } else {
      setElevation(tower.elevation);
    }
  }, [tower]);

  const handleSave = () => {
    onSave({ name, frequency, elevation });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-400 max-w-md w-full rounded-sm">
        <div className="bg-black text-white px-4 py-3 border-b border-gray-400 flex justify-between items-center">
          <h2 className="text-lg font-normal">Tower Configuration</h2>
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
              Tower Name:
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-2 py-2 border border-gray-300 focus:outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-xs font-normal text-gray-600 mb-1 uppercase tracking-wide">
              Frequency (GHz):
            </label>
            <input
              type="number"
              value={frequency}
              onChange={(e) => setFrequency(parseFloat(e.target.value))}
              step="0.1"
              min="0.1"
              max="100"
              className="w-full px-2 py-2 border border-gray-300 focus:outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-xs font-normal text-gray-600 mb-1 uppercase tracking-wide">
              Position:
            </label>
            <p className="text-sm text-gray-700 bg-gray-50 border border-gray-300 px-2 py-2">
              Lat: {tower.position.lat.toFixed(6)}, Lng:{" "}
              {tower.position.lng.toFixed(6)}
            </p>
          </div>

          <div>
            <label className="block text-xs font-normal text-gray-600 mb-1 uppercase tracking-wide">
              Elevation:
            </label>
            <p className="text-sm text-gray-700 bg-gray-50 border border-gray-300 px-2 py-2">
              {loading
                ? "Loading..."
                : elevation !== null && elevation !== "N/A"
                ? `${elevation} m`
                : "N/A"}
            </p>
          </div>
        </div>

        <div className="bg-gray-50 border-t border-gray-300 px-4 py-3 flex justify-between">
          <button
            onClick={onDelete}
            className="px-3 py-2 bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 font-normal"
          >
            Delete Tower
          </button>
          <div className="space-x-2">
            <button
              onClick={onClose}
              className="px-3 py-2 bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 font-normal rounded-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-3 py-2 bg-black text-white border border-black hover:bg-gray-800 font-normal rounded-sm"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TowerModal;
