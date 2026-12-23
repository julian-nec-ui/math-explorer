"use client";

// (it. 1027, Julian: "start with what you like") grade 8, Geometry › Areas & Volumes: the area of a cylinder, a cone, a sphere, a
// cube and a square pyramid — each opened flat, its net measured piece by piece. The board is Volume's (SolidsBoard, `area`)
import type { ReactElement } from 'react';
import type { BoardProps } from '../../math/shared';
import { SolidsBoard } from './VolumeBoard';

export default function AreasBoard(p: BoardProps): ReactElement { return <SolidsBoard {...p} area />; }
