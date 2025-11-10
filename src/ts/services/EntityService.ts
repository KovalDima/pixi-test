import {type Container} from "pixi.js";
import {type GameObjectManager} from "../factory/GameObjectManager";
import {type AnimationService} from "./AnimationService";
import {type ParticleService} from "./ParticleService";
import {type SpriteObject} from "../gameobjects/SpriteObject";
import {type PseudoEntity} from "../gameobjects/PseudoEntity";
import {ParticleConfigs} from "../particles/ParticleConfigs";
import {GameConstants} from "../GameConstants";
import {type Emitter} from "@pixi/particle-emitter";
import {AssetConstants} from "../AssetConstants";

export class EntityService {
    private readonly manager: GameObjectManager;
    private readonly animationService: AnimationService;
    private readonly particleService: ParticleService;
    private readonly stage: Container;
    private readonly chest: SpriteObject;

    private pseudoEntities: PseudoEntity[] = [];

    constructor(
        manager: GameObjectManager,
        animationService: AnimationService,
        particleService: ParticleService,
        stage: Container,
        chest: SpriteObject
    ) {
        this.manager = manager;
        this.animationService = animationService;
        this.particleService = particleService;
        this.stage = stage;
        this.chest = chest;
    }

    // arrow func!!!
    public spawnEntity = () => {
        const bounds = this.stage.getBounds();
        const x = Math.random() * (bounds.width * 0.8);
        const y = (Math.random() * (bounds.height * 0.6)) + (bounds.height * 0.2);

        const entity = this.manager.create("entity", {
            imgUrl: AssetConstants.ALIAS_ENTITY,
            x: x,
            y: y,
            anchor: 0.5,
            scale: GameConstants.ENTITY_SCALE
        });

        // look here!?
        entity.onClick = () => this.onEntityClick(entity);

        this.stage.addChild(entity.view);
        this.pseudoEntities.push(entity);
    }

    private onEntityClick(entity: PseudoEntity) {
        const entityPosition = { x: entity.view.x, y: entity.view.y };
        const indexOfEntity = this.pseudoEntities.indexOf(entity);
        const coin = this.manager.create("coin", {
            imgUrl: AssetConstants.ALIAS_COIN,
            x: entityPosition.x,
            y: entityPosition.y,
            anchor: 0.5,
            scale: GameConstants.COIN_START_SCALE
        });
        const sparksEmitter = this.particleService.createEmitter(ParticleConfigs.sparks);

        this.stage.removeChild(entity.view);
        this.manager.put("entity", entity);

        if (indexOfEntity > -1) {
            this.pseudoEntities.splice(indexOfEntity, 1);
        } else {
            return;
        }

        this.stage.addChild(coin.view);
        this.particleService.followTarget(sparksEmitter, coin.view);
        this.animationService.flyTo(coin.view, this.getChestTargetPos(), {
            duration: GameConstants.COIN_FLY_DURATION_SEC,
            ease: GameConstants.COIN_FLY_EASE
        }).then(() => this.onCoinArrived(coin, sparksEmitter));
    }

    private onCoinArrived(coin: SpriteObject, sparks: Emitter) {
        this.stage.removeChild(coin.view);
        this.manager.put("coin", coin);

        this.particleService.stopEmitter(sparks);

        this.particleService.playEmitterAt(
            this.getChestTargetPos(),
            ParticleConfigs.explosion
        );
    }

    private getChestTargetPos() {
        return {
            x: this.chest.view.x + this.chest.view.width / 2,
            y: this.chest.view.y + this.chest.view.height / 2
        };
    }
}