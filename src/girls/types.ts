import type {FC} from 'react';

export type ShotProps = {t: number; b: number; len: number};
export type Cue = [beats: number, shot: FC<ShotProps>];
