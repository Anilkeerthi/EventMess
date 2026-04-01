namespace my.cy.ED;

entity PurchaseRequests {
    key ID              : UUID;
    requesterId         : String;
    itemDescription     : String;
    quantity            : Integer;   
}