import type {TRectangleConfig, TSpriteGridConfig, TSpriteConfig} from "../gameobjects/types";
import {type RectangleObject } from "../gameobjects/RectangleObject";
import {type SpriteGridObject } from "../gameobjects/SpriteGridObject";
import {type IGameObjectFactory} from "./IGameObjectFactory";
import {type SpriteObject} from "../gameobjects/SpriteObject";
import {type PseudoEntity} from "../gameobjects/PseudoEntity";

export type TGameObjectMap = {
    rectangle: RectangleObject,
    spriteGrid: SpriteGridObject,
    sprite: SpriteObject,
    chest: SpriteObject,
    coin: SpriteObject,
    entity: PseudoEntity
}

export type TGameObjectConfigMap = {
    rectangle: TRectangleConfig,
    spriteGrid: TSpriteGridConfig,
    sprite: TSpriteConfig,
    chest: TSpriteConfig,
    coin: TSpriteConfig,
    entity: TSpriteConfig;
}

export type TGameObject = keyof TGameObjectMap;

export type TStrategyMap = {
    [K in TGameObject]: IGameObjectFactory<TGameObjectMap[K], TGameObjectConfigMap[K]>
}