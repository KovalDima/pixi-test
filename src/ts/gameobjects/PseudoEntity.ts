import {SpriteObject} from "./SpriteObject";
import {type FederatedPointerEvent} from "pixi.js";

export class PseudoEntity extends SpriteObject {
    public onClick = () => {};

    constructor() {
        super();
        this.view.eventMode = "static";
        this.view.cursor = "pointer";
        this.view.on("pointerdown", (e: FederatedPointerEvent) => {
            e.stopPropagation();
            this.onClick();
        });
    }

    public reset() {
        super.reset();
        this.onClick = () => {};
    }
}