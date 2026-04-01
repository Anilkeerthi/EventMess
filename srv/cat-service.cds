using my.cy.ED as event from '../db/schema';

service eventService {

    entity PurchaseRequests as projection on event.PurchaseRequests;

    action createPurchaseRequest(requesterId: String,
                                 itemDescription: String,
                                 quantity: Integer, ) returns String;


}
