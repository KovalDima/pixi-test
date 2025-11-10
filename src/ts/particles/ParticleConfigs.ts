import {type EmitterConfigV3} from "@pixi/particle-emitter";
import {Texture} from "pixi.js";

export class ParticleConfigs {
    public static sparks: EmitterConfigV3 = {
        lifetime: { min: 0.4, max: 0.8 },
        frequency: 0.001,
        emitterLifetime: -1,
        maxParticles: 300,
        pos: {x: 0, y: 0},
        behaviors: [
            {
                type: "spawnShape",
                config: {
                    type: "torus",
                    data: {
                        x: 0,
                        y: 0,
                        radius: 65,
                        innerRadius: 0
                    }
                }
            },
            {
                type: "alpha",
                config: {
                    alpha: {
                        list: [
                            { value: 1, time: 0 },
                            { value: 0.5, time: 1 }
                        ]
                    }
                }
            },
            {
                type: "scale",
                config: {
                    scale: {
                        list: [
                            { value: 0.35, time: 0 },
                            { value: 0.05, time: 1 }
                        ]
                    }
                }
            },
            {
                type: "color",
                config: {
                    color: {
                        list: [
                            { value: "#ffa700", time: 0 },
                            { value: "#fff95e", time: 1 }
                        ]
                    }
                }
            },
            {
                type: "moveSpeed",
                config: {
                    speed: {
                        list: [
                            { value: 120, time: 0 },
                            { value: 30, time: 1 }
                        ]
                    },
                    minMult: 1.5
                }
            },
            {
                type: "blendMode",
                config: {
                    blendMode: "add"
                }
            },
            {
                type: "textureSingle",
                config: {
                    texture: Texture.WHITE,
                }
            }
        ]
    };

    public static explosion: EmitterConfigV3 = {
        lifetime: { min: 0.2, max: 0.7 },
        frequency: 0.0001,
        emitterLifetime: 0.4,
        maxParticles: 500,
        pos: { x: 0, y: 0 },
        behaviors: [
            {
                type: "spawnShape",
                config: {
                    type: "torus",
                    data: {
                        x: 0,
                        y: 0,
                        radius: 50,
                        innerRadius: 0
                    }
                }
            },
            {
                type: "moveAcceleration",
                config: {
                    accel: {
                        x: 0,
                        y: 1500
                    },
                    minStart: 600,
                    maxStart: 600,
                    rotate: true
                }
            },
            {
                type: "alpha",
                config: {
                    alpha: {
                        list: [{ value: 1, time: 0 }, { value: 0.5, time: 1 }]
                    }
                }
            },
            {
                type: "scale",
                config: {
                    scale: {
                        list: [{ value: 0.3, time: 0 }, { value: 0.03, time: 1 }]
                    },
                    minMult: 1.5
                }
            },

            {
                type: "color",
                config: {
                    color: {
                        list: [{ value: "#f50e0e", time: 0 }, { value: "#d3350e", time: 1 }]
                    }
                }
            },
            {
                type: "moveSpeed",
                config: {
                    speed: {
                        list: [{ value: 175, time: 0 }, { value: 60, time: 1 }]
                    },
                    minMult: 1.4
                }
            },
            {
                type: "rotationStatic",
                config: {
                    min: 180,
                    max: 360
                }
            },
            {
                type: "blendMode",
                config: {
                    blendMode: "add"
                }
            },
            {
                type: "textureSingle",
                config: {
                    texture: Texture.WHITE,
                }
            }
        ]
    };
}