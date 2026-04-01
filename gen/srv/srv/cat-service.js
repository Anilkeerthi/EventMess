const cds = require('@sap/cds');
module.exports = cds.service.impl(async function () {
    // Connect to the custom messaging service defined in package.json 
    const messaging = await cds.connect.to('messaging');
    /** 
     * Action: createPurchaseRequest 
     * Bridges a synchronous REST action to an asynchronous Event Mesh topic. 
     */
    this.on('createPurchaseRequest', async (req) => {
        const { requesterId, itemDescription, quantity } = req.data;
        const payload = { requesterId, itemDescription, quantity };
        // Emit the event to the topic defined in the mesh 
        await messaging.emit('TestTopicEP', payload);
        return `Message '${payload.requesterId}' successfully.`;
    });
    /** 
     * Listener: TestTopicEP 
     * Handles incoming events from the Event Mesh and persists data to the database. 
     */
    messaging.on('TestTopicEP', async (msg) => {
        // Parse the incoming binary data 
        const parsedData = typeof msg.data === 'string' ? JSON.parse(msg.data) : msg.data;
        // Persist the event to the database 
        console.log(parsedData,"Data")
        await INSERT.into('my.cy.ED.PurchaseRequests').entries(parsedData);
    });
}); 