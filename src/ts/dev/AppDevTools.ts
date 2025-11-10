import {type Application} from "pixi.js";
import {initDevtools as initPixiDevTools} from "@pixi/devtools";
import Stats from "stats.js";
import {GUIManager} from "../gui/GUIManager";
import {GUIRectangleObject} from "./gui-integrators/GUIRectangleObject";
import {GUISpriteGridObject} from "./gui-integrators/GUISpriteGridObject";
import {GUIFilters} from "./gui-integrators/GUIFilters";
import {type TGameObjectMap} from "../factory/types";
import {type FilterService} from "../services/FilterService";
import {ButtonControl} from "../gui/ButtonControl";
import {type EntityService} from "../services/EntityService";

export class AppDevTools {
    private readonly app: Application;
    private readonly gameService: EntityService;

    constructor(app: Application, gameService: EntityService) {
        this.app = app;
        this.gameService = gameService;
    }

    public init() {
        initPixiDevTools({app: this.app});
        this.runStats();
        return this;
    }

    private runStats() {
        const stats = new Stats();
        stats.showPanel(0);
        document.body.appendChild(stats.dom);
        this.app.ticker.add(() => {
            stats.update();
        });
    }

    public initGUI(gameObjects: TGameObjectMap, filterService: FilterService) {
        const guiManager = new GUIManager();

        this.app.ticker.add(() => {
            guiManager.update();
        });

        const {spriteGrid, rectangle} = gameObjects;

        new GUIRectangleObject(rectangle, guiManager, () => rectangle.redraw());
        new GUISpriteGridObject(spriteGrid, guiManager, () => spriteGrid.redraw());
        new GUIFilters(filterService, guiManager);
        guiManager.addControls([
            new ButtonControl(this.gameService, {methodName: "spawnEntity", label: "Spawn Monstro"})
        ], "Spawn Entity")
    }
}