const cds = require('@sap/cds');
const solace = require('solclientjs');


class SolaceService extends cds.MessagingService {
    constructor() {
        super();
        this.pendingSubscriptions = new Set();
        this.isReady = false; // Initialized properly 
    }
    async init() {
        const factoryProps = new solace.SolclientFactoryProperties();
        factoryProps.profile = solace.SolclientFactoryProfiles.version10;
        solace.SolclientFactory.init(factoryProps);
        this.session = solace.SolclientFactory.createSession({
            url: process.env.SOLACE_URL ,
            vpnName: process.env.SOLACE_VPN ,
            userName: process.env.SOLACE_USERNAME ,
            password: process.env.SOLACE_PASSWORD 
        });
        // Connection Lifecycle 
        this.session.on(solace.SessionEventCode.UP_NOTICE, () => {
            this.isReady = true;
            // Process queued subscriptions 
            for (const event of this.pendingSubscriptions) {
                this.session.subscribe(solace.SolclientFactory.createTopic(event));
            }
            this.pendingSubscriptions.clear();
        });
        // Message Handling 
        this.session.on(solace.SessionEventCode.MESSAGE, async (message) => {
            const rawData = message.getBinaryAttachment();
            await super.emit({ event: "TestTopicEP", data: rawData });
        });
        this.session.connect();
        await super.init();
    }
    async emit(event, data) {
        const message = solace.SolclientFactory.createMessage();
        message.setDestination(solace.SolclientFactory.createTopic(event));
        message.setBinaryAttachment(JSON.stringify(data)); // Serialization 
        this.session.send(message);
    }
    async on(event, handler) {
        super.on(event, handler);
        if (this.isReady) {
            this.session.subscribe(solace.SolclientFactory.createTopic(event), true, event, 10000);
        } else {
            this.pendingSubscriptions.add(event);
        }
    }
}
module.exports = SolaceService; 