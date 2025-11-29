import React from "react";

const Controls = ({
  mode,
  setMode,
  clearAll,
  towers,
  links,
  linkingTower,
  setLinkingTower,
}) => {
  return (
    <div className="w-80 bg-gray-50 border-r border-gray-300 overflow-y-auto">
      <div className="p-4 space-y-4">
        <div>
          <h3 className="text-sm font-normal mb-2 text-gray-600 uppercase tracking-wide">
            Controls
          </h3>
          <div className="space-y-1">
            <button
              onClick={() => {
                setMode("add");
                setLinkingTower(null);
              }}
              className={`w-full px-3 py-2 font-normal border rounded-sm ${
                mode === "add"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
              }`}
            >
              Add Tower Mode
            </button>
            <button
              onClick={() => setMode("link")}
              className={`w-full px-3 py-2 font-normal border rounded-sm ${
                mode === "link"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
              }`}
            >
              Link Towers Mode
            </button>
            <button
              onClick={clearAll}
              className="w-full px-3 py-2 font-normal bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 rounded-sm"
            >
              Clear All
            </button>
          </div>
        </div>

        {linkingTower && (
          <div className="bg-gray-100 border border-gray-400 p-3 rounded-sm">
            <p className="text-sm font-normal text-gray-800">
              Linking from: {linkingTower.name}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              Click another tower to create a link
            </p>
            <button
              onClick={() => setLinkingTower(null)}
              className="mt-2 text-xs text-gray-700 hover:text-black underline"
            >
              Cancel
            </button>
          </div>
        )}

        <div className="bg-white border border-gray-300 p-3 rounded-sm">
          <h3 className="text-sm font-normal mb-2 text-gray-600 uppercase tracking-wide">
            Statistics
          </h3>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Towers:</span>
              <span className="font-normal text-gray-800">{towers.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Links:</span>
              <span className="font-normal text-gray-800">{links.length}</span>
            </div>
          </div>
        </div>

        {towers.length > 0 && (
          <div>
            <h3 className="text-sm font-normal mb-2 text-gray-600 uppercase tracking-wide">
              Towers
            </h3>
            <div className="space-y-1 max-h-60 overflow-y-auto">
              {towers.map((tower) => (
                <div
                  key={tower.id}
                  className="bg-white border border-gray-300 p-2 text-sm rounded-sm"
                >
                  <div className="font-normal text-gray-900">{tower.name}</div>
                  <div className="text-gray-600 text-xs mt-1">
                    {tower.frequency} GHz
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Controls;
