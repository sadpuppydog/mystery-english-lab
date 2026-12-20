import React from 'react';
import { LabScene, SCENES } from './scenes.jsx';

// 作答前是否就顯示節慶場景。
// true：一進題目格就顯示該節慶的夜景；false：作答時顯示密室實驗室，答題後才點亮節慶場景。
export const SHOW_SCENE_BEFORE_ANSWER = true;

export const sceneFor = (topicId) => SCENES[topicId] || null;

export default function SceneBackdrop({ topicId, revealed }) {
  const scene = sceneFor(topicId);
  const showFestival = scene && (revealed || SHOW_SCENE_BEFORE_ANSWER);
  const Festival = scene?.Scene;
  return (
    <div className={`fest-scene${revealed ? ' is-revealed' : ''}${SHOW_SCENE_BEFORE_ANSWER ? ' is-early' : ''}`} aria-hidden="true">
      {!showFestival && <svg className="scene-layer scene-lab" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><LabScene /></svg>}
      {showFestival && (
        <svg className="scene-layer scene-festival" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><Festival id={`sc-${topicId}`} /></svg>
      )}
      <div className="scene-fog" />
      <div className="scene-grain" />
      <div className="scene-vignette" />
    </div>
  );
}
