import { useEffect, useReducer, useState } from "react";
import { loadData, saveData } from "../storage/savedData.ts";
import { updateData } from "../storage/updateData.ts";
import { GameScreen } from "./GameScreen.tsx";
import { HistoryScreen } from "./HistoryScreen.tsx";
import { SetupScreen } from "./SetupScreen.tsx";

export function App() {
  const [data, dispatch] = useReducer(updateData, localStorage, loadData);
  const [isShowingHistory, setIsShowingHistory] = useState(false);

  useEffect(() => saveData(localStorage, data), [data]);

  const startGame = (players: string[]) =>
    dispatch({ type: "gameStarted", id: crypto.randomUUID(), startedAt: Date.now(), players });

  if (data.currentGame) {
    return <GameScreen game={data.currentGame} dispatch={dispatch} onPlayAgain={startGame} />;
  }
  if (isShowingHistory) {
    return <HistoryScreen data={data} dispatch={dispatch} onBack={() => setIsShowingHistory(false)} />;
  }
  return (
    <SetupScreen
      initialNames={data.lastPlayerNames}
      onStart={startGame}
      onShowHistory={() => setIsShowingHistory(true)}
    />
  );
}
