// 막 id(scenes/scenes.json 의 id) → 장면 컴포넌트. 막을 추가하면 여기에 등록한다.
import type { ComponentType } from 'react';
import type { Caption } from '@remotion/captions';
import { Example } from './Example';

export type ActProps = { captions: Caption[]; dur: number };
export const ACTS: Record<string, ComponentType<ActProps>> = {
  'act1': Example,
};
