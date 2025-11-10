import {Container, type DisplayObject} from "pixi.js";
import {Emitter, type EmitterConfigV3} from "@pixi/particle-emitter";

export class ParticleService {
    private readonly particleContainer: Container;
    private readonly activeEmitters: Emitter[] = [];
    private readonly followingEmitters: Map<Emitter, DisplayObject> = new Map();

    constructor(stage: Container) {
        this.particleContainer = new Container();
        stage.addChild(this.particleContainer);
    }

    public createEmitter(config: EmitterConfigV3) {
        const emitter = new Emitter(this.particleContainer, config)
        this.activeEmitters.push(emitter);
        return emitter;
    }

    public playEmitterAt(position: { x: number, y: number }, config: EmitterConfigV3) {
        const emitter = new Emitter(this.particleContainer, config)
        emitter.updateOwnerPos(position.x, position.y);
        emitter.playOnceAndDestroy();
    }

    public followTarget(emitter: Emitter, target: DisplayObject) {
        emitter.updateOwnerPos(target.x, target.y);
        this.followingEmitters.set(emitter, target);
        emitter.emit = true;
    }

    public stopEmitter(emitter: Emitter) {
        emitter.emit = false;
        this.followingEmitters.delete(emitter);
        this.removeEmitter(emitter);
        emitter.cleanup();
        emitter.destroy();
    }

    private removeEmitter(emitter: Emitter) {
        const index = this.activeEmitters.indexOf(emitter);
        if (index > -1) {
            this.activeEmitters.splice(index, 1);
        }
    }

    public update(delta: number) {
        const deltaSeconds = delta / 60.0;

        for (const [emitter, target] of this.followingEmitters.entries()) {
            emitter.updateOwnerPos(target.x, target.y);
        }

        for (let i = this.activeEmitters.length - 1; i >= 0; i--) {
            this.activeEmitters[i].update(deltaSeconds);
        }
    }
}