import { useState } from "react";
import { MainMenu } from "./components/MainMenu";
import { GameEngine } from "./components/GameEngine";
import { Shop } from "./components/Shop";
import { Skills } from "./components/Skills";
import { Multiplayer } from "./components/Multiplayer";
import { Settings } from "./components/Settings";
import { Events } from "./components/Events";
import { GameState } from "./types";

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);

  return (
    <div className="w-full h-screen overflow-hidden bg-black">
      {gameState === GameState.MENU && (
        <MainMenu onStateChange={setGameState} />
      )}
      
      {gameState === GameState.PLAYING && (
        <GameEngine />
      )}

      {gameState === GameState.SHOP && (
        <Shop onClose={() => setGameState(GameState.MENU)} />
      )}

      {gameState === GameState.SKILLS && (
        <Skills onClose={() => setGameState(GameState.MENU)} />
      )}

      {gameState === GameState.MULTIPLAYER && (
        <Multiplayer onClose={() => setGameState(GameState.MENU)} />
      )}

      {gameState === GameState.SETTINGS && (
        <Settings onClose={() => setGameState(GameState.MENU)} />
      )}

      {gameState === GameState.EVENTS && (
        <Events onClose={() => setGameState(GameState.MENU)} />
      )}

      {/* Back to menu button for dev/testing */}
      {gameState !== GameState.MENU && (
        <button 
          onClick={() => setGameState(GameState.MENU)}
          className="fixed top-4 left-4 z-50 bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg backdrop-blur-sm text-xs"
        >
          EXIT
        </button>
      )}
    </div>
  );
}
