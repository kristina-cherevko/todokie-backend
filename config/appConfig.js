let _ = require('lodash');
require('dotenv').config();

let config = {
    // development: {
    //     // defaultContactEmail: 'kz@koolground.com',
    //     // storage: [{
    //     //     prefix: 'fs1',
    //     //     storagePath: './filestorage',
    //     //     priority: 10
    //     // }, {
    //     //     prefix: 'fs2',
    //     //     storagePath: './filestorage',
    //     //     priority: 100
    //     // }],
    //     // storageEndpointUrl: '/filestorage/',

    //     oneSignal: {
    //         appId: 'fc97bd80-be29-4942-a322-4c18d58d6966',
    //         appAuthKey: 'MGViNzFkYWUtMDVjNy00MmQ1LTljNjMtOTVlYjgxZTNhYjQ3'
    //     }
    // },

    default: {
        defaultContactEmail: 'hey@todo.com',
        appVersion: {
            ios: {
                minVersion: '1.0.430',
                currentVersion: '1.0.430'
            }
        },
        logs: {
            folder: process.env.KG_LOG_FOLDER || './logs/',
            level: process.env.KG_API_LOG_LEVEL || 'debug'
        },
        apiWhiteList: [process.env.KG_WEB_URL || 'http://localhost:4200'],

        storage: [{
            prefix: 'fs2',
            storagePath: '/opt/todo-fs',
            priority: 10
        }],

        siteUrl: process.env.KG_WEB_URL || 'http://localhost:4200',
        storageEndpointUrl: '/fs/',
        billing: {
            prices: {
                monthly: {
                    free: 0,
                    teacher_pro: 2.99,
                    school_pro: 1.08
                },
                yearly: {
                    free: 0,
                    teacher_pro: 1.99,
                    school_pro: 9.99
                }
            },
            maxLimits: {
                students: {
                    free: 75,
                    teacher_pro: 150,
                    school_pro: 0
                }
            },
            trialPeriod: {
                free: 0,
                teacher_pro: 1,
                school_pro: 1
            },
            defaultLimits: {
                free: {
                    student: 60,
                    classes: 0,
                    assignments: 30,
                    teachers: 2
                },
                teacher_pro: {
                    student: 150,
                    classes: 0,
                    assignments: 0,
                    teachers: 5
                },
                school_pro: {
                    student: 300,
                    classes: 0,
                    assignments: 0,
                    teachers: 0
                }
            },

            stripePrivateKey: process.env.KG_STRIPE_PK,
        },
        oneSignal: {
            appId: process.env.KG_ONESIGNAL_APPID,
            appAuthKey: process.env.KG_ONESIGNAL_AUTH
        },
        cacheServer: {
            host: process.env.KG_CACHE_HOST || 'todo-stage-m.local',
            port: process.env.KG_CACHE_PORT || 6379,
            prefix: process.env.KG_CACHE_PREFIX || 'l',
            maxConnectAttempts: 3
        },
        queueServer: {
            maxConnectAttempts: 1,
            reconnectRate: 3000,
            host: process.env.KG_QUEUE_HOST || 'localhost',
            vhost: process.env.KG_QUEUE_VHOST || '/local',
            username: process.env.KG_QUEUE_USER,
            password: process.env.KG_QUEUE_PASSWORD
        },
        tokensLifetime: {
            jwt: {
                web: '1m',
                app: '2d'
            },
            inviteToken: 60 * 24 * 30, //minutes
            restorePassword: 30, //minutes
            confirmEmail: 60 * 24 //minutes
        }
    }
};

exports.get = function get(env) {
    if (!env)
        env = process.env.NODE_ENV || 'development';

    let envConfig = config[env];
    if (envConfig)
        return _.assign(config.default, config[env]);
    else return config.default;
};