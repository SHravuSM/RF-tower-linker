import React, { useState, useRef } from "react";
import MapComponent from "./components/MapComponent";
import Controls from "./components/Controls";
import TowerModal from "./components/TowerModal";
import LinkModal from "./components/LinkModal";

function App() {
  const [mode, setMode] = useState("add");
  const [towers, setTowers] = useState([]);
  const [links, setLinks] = useState([]);
  const [selectedTower, setSelectedTower] = useState(null);
  const [selectedLink, setSelectedLink] = useState(null);
  const [linkingTower, setLinkingTower] = useState(null);
  const [showTowerModal, setShowTowerModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const towerIdCounter = useRef(1);
  const linkIdCounter = useRef(1);

  const addTower = (position) => {
    const newTower = {
      id: towerIdCounter.current++,
      name: `Tower ${towerIdCounter.current - 1}`,
      position,
      frequency: 5.0, // just for now/testing i setted this to 5 GHz
      elevation: null,
    };
    setTowers([...towers, newTower]);
    setSelectedTower(newTower);
    setShowTowerModal(true);
    return newTower;
  };

  const updateTower = (id, updates) => {
    setTowers(towers.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  const deleteTower = (id) => {
    setTowers(towers.filter((t) => t.id !== id));
    setLinks(links.filter((l) => l.from !== id && l.to !== id));
    setSelectedTower(null);
    setShowTowerModal(false);
  };

  const addLink = (fromId, toId) => {
    const fromTower = towers.find((t) => t.id === fromId);
    const toTower = towers.find((t) => t.id === toId);

    if (!fromTower || !toTower) return null;

    if (fromTower.frequency !== toTower.frequency) {
      alert(
        `Cannot link towers with different frequencies!\n${fromTower.name}: ${fromTower.frequency} GHz\n${toTower.name}: ${toTower.frequency} GHz`
      );
      return null;
    }

    const linkExists = links.some(
      (l) =>
        (l.from === fromId && l.to === toId) ||
        (l.from === toId && l.to === fromId)
    );

    if (linkExists) {
      alert("Link already exists between these towers!");
      return null;
    }

    const newLink = {
      id: linkIdCounter.current++,
      from: fromId,
      to: toId,
      frequency: fromTower.frequency,
      elevationProfile: null,
    };

    setLinks([...links, newLink]);
    return newLink;
  };

  const deleteLink = (id) => {
    setLinks(links.filter((l) => l.id !== id));
    setSelectedLink(null);
    setShowLinkModal(false);
  };

  const clearAll = () => {
    if (
      window.confirm("Are you sure you want to clear all towers and links?")
    ) {
      setTowers([]);
      setLinks([]);
      setSelectedTower(null);
      setSelectedLink(null);
      setLinkingTower(null);
    }
  };

  const handleTowerClick = (tower) => {
    if (mode === "link") {
      if (!linkingTower) {
        setLinkingTower(tower);
      } else {
        if (linkingTower.id !== tower.id) {
          addLink(linkingTower.id, tower.id);
        }
        setLinkingTower(null);
      }
    } else {
      setSelectedTower(tower);
      setShowTowerModal(true);
    }
  };

  const handleLinkClick = (link) => {
    setSelectedLink(link);
    setShowLinkModal(true);
  };

  return (
    <div className="h-screen flex flex-col bg-white">
      <header className="bg-black text-white border-b border-gray-300">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-normal">RF Link</h1>
          <p className="text-gray-300 text-sm mt-1">
            Plan point-to-point RF links between towers
          </p>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <Controls
          mode={mode}
          setMode={setMode}
          clearAll={clearAll}
          towers={towers}
          links={links}
          linkingTower={linkingTower}
          setLinkingTower={setLinkingTower}
        />

        <div className="flex-1 relative">
          <MapComponent
            mode={mode}
            towers={towers}
            links={links}
            addTower={addTower}
            onTowerClick={handleTowerClick}
            onLinkClick={handleLinkClick}
            linkingTower={linkingTower}
            selectedLink={selectedLink}
          />
        </div>
      </div>

      {showTowerModal && selectedTower && (
        <TowerModal
          tower={selectedTower}
          onClose={() => {
            setShowTowerModal(false);
            setSelectedTower(null);
          }}
          onSave={(updates) => {
            updateTower(selectedTower.id, updates);
            setShowTowerModal(false);
            setSelectedTower(null);
          }}
          onDelete={() => deleteTower(selectedTower.id)}
        />
      )}

      {showLinkModal && selectedLink && (
        <LinkModal
          link={selectedLink}
          towers={towers}
          onClose={() => {
            setShowLinkModal(false);
            setSelectedLink(null);
          }}
          onDelete={() => deleteLink(selectedLink.id)}
          updateLink={(id, updates) => {
            setLinks(
              links.map((ink) => (ink.id === id ? { ...ink, ...updates } : ink))
            );
          }}
        />
      )}
    </div>
  );
}

export default App;
