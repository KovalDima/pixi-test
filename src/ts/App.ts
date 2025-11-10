import {Application, Assets, DisplayObject, Texture} from "pixi.js";
import {AssetConstants} from "./AssetConstants";
import {GameObjectManager} from "./factory/GameObjectManager";
import {PooledGameObjectFactory} from "./factory/PooledGameObjectFactory";
import {RectangleObject} from "./gameobjects/RectangleObject";
import {SpriteGridObject} from "./gameobjects/SpriteGridObject";
import {SpriteObject} from "./gameobjects/SpriteObject";
import {AnimationService} from "./services/AnimationService";
import {FilterService} from "./services/FilterService";
import {type TGameObjectMap} from "./factory/types";
import {StageEffects} from "./services/StageEffects";

import {ParticleService} from "./services/ParticleService";
import {PseudoEntity} from "./gameobjects/PseudoEntity";
import {GameConstants} from "./GameConstants";
import {EntityService} from "./services/EntityService";

export class PixiApp {
    private readonly app: Application;
    private appWidth = 0;
    private appHeight = 0;
    private manager: GameObjectManager;
    private stageEffects: StageEffects;
    private readonly animationService: AnimationService;
    private readonly filterService: FilterService;
    private readonly particleService: ParticleService;
    private readonly entityService: EntityService;
    // private readonly gameObjects: TGameObjectMap;
    private readonly staticObjects: Partial<TGameObjectMap>;
    // private namedSprites: Record<string, SpriteObject> = {};
    private readonly chest: SpriteObject;
    private pseudoEntities: PseudoEntity[] = [];

    private constructor(parent: HTMLElement) {
        this.app = PixiApp.initPixi(parent);
        this.updateAppSize();
        this.manager = new GameObjectManager();
        this.stageEffects = new StageEffects(this.app);
        this.animationService = new AnimationService();
        this.filterService = new FilterService();
        this.particleService = new ParticleService(this.app.stage);

        this.registerFactories();
        const {staticObjects, chest} = this.initGameObjects();
        this.staticObjects = staticObjects;
        this.chest = chest;

        this.entityService = new EntityService(
            this.manager,
            this.animationService,
            this.particleService,
            this.app.stage,
            this.chest
        );

        this.animateGameObjects();
        this.applyTransformations();
        this.applyFilters();
        this.startGameLoop();

        if (__DEV__) {
            const { AppDevTools } = require("./dev/AppDevTools");
            new AppDevTools(this.app, this.entityService).init().initGUI(this.staticObjects, this.filterService);
        }
    }

    public static async create(parent: HTMLElement): Promise<PixiApp> {
        await Assets.load(AssetConstants.SYMBOLS_JSON);
        return new PixiApp(parent);
    }

    private static initPixi(parent: HTMLElement) {
        const app = new Application({
            resizeTo: window,
            backgroundColor: 0x1a1a2e,
            antialias: true
        });

        parent.appendChild(app.view as HTMLCanvasElement);
        return app;
    }

    private registerFactories() {
        this.manager.register(
            "rectangle",
            new PooledGameObjectFactory(() => new RectangleObject(), 10)
        );
        this.manager.register(
            "spriteGrid",
            new PooledGameObjectFactory(() => new SpriteGridObject(), 5)
        );
        this.manager.register(
            "sprite",
            new PooledGameObjectFactory(() => new SpriteObject(), 15)
        );
        this.manager.register(
            "chest",
            new PooledGameObjectFactory(() => new SpriteObject(), 1)
        );
        this.manager.register(
            "coin",
            new PooledGameObjectFactory(() => new SpriteObject(), 10)
        );
        this.manager.register(
            "entity",
            new PooledGameObjectFactory(() => new PseudoEntity(), 10)
        );
    }

    private initGameObjects(): { staticObjects: Partial<TGameObjectMap>, chest: SpriteObject } {
        const spriteGrid = this.manager.create("spriteGrid", {
            imgUrl: AssetConstants.BUNNY_URL,
            x: this.appWidth / 6,
            y: this.appHeight / 4,
            gridAmount: 25,
            columns: 5,
            spacing: 40
        });
        this.app.stage.addChild(spriteGrid.view);

        const rectangle = this.manager.create("rectangle", {
            x: this.appWidth / 2,
            y: this.appHeight / 2,
            width: 300,
            height: 300,
            color: 0xFF0000,
            opacity: 1.0,
            centered: true
        });
        this.app.stage.addChild(rectangle.view);

        const coin = this.manager.create("sprite", {
            imgUrl: AssetConstants.ALIAS_COIN,
            x: this.appWidth * 0.08,
            y: this.appHeight * 0.9,
            anchor: 0.5,
            scale: 0.5
        });
        this.app.stage.addChild(coin.view);

        const chestTexture = Texture.from(AssetConstants.ALIAS_CHEST);
        const chest = this.manager.create("chest", {
            imgUrl: AssetConstants.ALIAS_CHEST,
            x: this.appWidth - (chestTexture.width * GameConstants.CHEST_SCALE) - GameConstants.CHEST_MARGIN,
            y: GameConstants.CHEST_MARGIN,
            anchor: { x: 0, y: 0 },
            scale: GameConstants.CHEST_SCALE
        });
        this.app.stage.addChild(chest.view);

        return {
            staticObjects: {
                spriteGrid,
                rectangle,
                sprite: coin,
                chest: chest // ???
            },
            chest: chest
        };
    }

    private animateGameObjects() {
        const {spriteGrid, rectangle, sprite} = this.staticObjects;
        const {appearFromTop, pulsate, fadeOut, sway} = this.animationService;

        if (rectangle) {
            appearFromTop(rectangle.view);
            pulsate(rectangle.view);
        }
        if (spriteGrid) {
            appearFromTop(spriteGrid.view, {duration: 2.0, delay: 0.5, yOffset: 600});
            sway(spriteGrid.view, {delay: 2.0, duration: 1.0});
            fadeOut(spriteGrid.view, {delay: 5.0, duration: 5.0});
        }
        if (sprite) {
            sway(sprite.view, {delay: 0, duration: 0.6});
        }
    }

    private applyTransformations() {
        const {rectangle, spriteGrid} = this.staticObjects;

        if (rectangle) {
            rectangle.view.scale.set(0.75, 1.2);
            rectangle.view.rotation = 45 * Math.PI / 180;
        }
        if (spriteGrid) {
            spriteGrid.view.y += 100;
            spriteGrid.view.x += 150;
            spriteGrid.view.scale.set(2);
            spriteGrid.view.rotation = -20 * Math.PI / 180;
        }
    }

    private applyFilters() {
        const { spriteGrid, rectangle } = this.staticObjects;
        const blurFilter = this.filterService.createBlurFilter();
        const colorFilter = this.filterService.createColorMatrixFilter();

        if (spriteGrid) {
            this.filterService.applyFilters(spriteGrid.view, [blurFilter, colorFilter]);
            this.filterService.animateBlur(blurFilter, { to: 8, duration: 1.0, delay: 2.0 });
        }
        if (rectangle) {
            this.filterService.applyFilters(rectangle.view, [colorFilter]);
            this.filterService.animateHueRotation(colorFilter, {});
        }
    }

    private startGameLoop() {
        this.app.ticker.add((delta) => {
            this.stageEffects.update(delta);
            this.particleService.update(delta);
        });
    }

    private updateAppSize() {
        this.appWidth = this.app.screen.width;
        this.appHeight = this.app.screen.height;
    }

    public destroy() {
        this.app.destroy(true, { children: true });
    }
}
