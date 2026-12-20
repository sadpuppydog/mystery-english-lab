import React from 'react';
import { LabScene, SCENES } from './scenes.jsx';

// 作答前是否就顯示節慶場景。
// 預設 false：場景會透露題目主題（例如看到天燈就知道是平溪），所以先顯示密室，答題後才「點亮」節慶記憶。
export const SHOW_SCENE_BEFORE_ANSWER = false;

export const sceneFor = (topicId) => SCENES[topicId] || null;

export default function SceneBackdrop({ topicId, revealed }) {
  const scene = sceneFor(topicId);
  const showFestival = scene && (revealed || SHOW_SCENE_BEFORE_ANSWER);
  const Festival = scene?.Scene;
  return (
    <div className={`fest-scene${revealed ? ' is-revealed' : ''}${SHOW_SCENE_BEFORE_ANSWER ? ' is-early' : ''}`} aria-hidden="true">
      <svg className="scene-layer scene-lab" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><LabScene /></svg>
      {showFestival && (
        <svg className="scene-layer scene-festival" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><Festival id={`sc-${topicId}`} /></svg>
      )}
      <div className="scene-fog" />
      <div className="scene-grain" />
      <div className="scene-vignette" />
    </div>
  );
}
