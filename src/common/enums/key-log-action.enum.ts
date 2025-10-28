export enum KeyLogAction {
    /**
     * Action for when keys/keycard are given to the guest, typically at check-in.
     */
    HANDOVER_TO_GUEST = 'HANDOVER_TO_GUEST',

    /**
     * Action for when keys/keycard are returned by the guest, typically at check-out.
     */
    RETURNED_BY_GUEST = 'RETURNED_BY_GUEST',
}