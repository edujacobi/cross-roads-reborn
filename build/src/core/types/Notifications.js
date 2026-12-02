"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationType = void 0;
exports.isNotificationType = isNotificationType;
var NotificationType;
(function (NotificationType) {
    NotificationType[NotificationType["Other"] = 0] = "Other";
    NotificationType[NotificationType["Daily"] = 1] = "Daily";
    NotificationType[NotificationType["Job"] = 2] = "Job";
    NotificationType[NotificationType["Robbery"] = 3] = "Robbery";
    NotificationType[NotificationType["Free"] = 4] = "Free";
    NotificationType[NotificationType["Hospital"] = 5] = "Hospital";
    NotificationType[NotificationType["AlmsGive"] = 6] = "AlmsGive";
    NotificationType[NotificationType["AlmsReceive"] = 7] = "AlmsReceive";
    NotificationType[NotificationType["Scavenge"] = 8] = "Scavenge";
    NotificationType[NotificationType["BeatUp"] = 9] = "BeatUp";
    NotificationType[NotificationType["Casino"] = 10] = "Casino";
    NotificationType[NotificationType["Gang"] = 11] = "Gang";
    NotificationType[NotificationType["InvestmentYield"] = 12] = "InvestmentYield";
    NotificationType[NotificationType["InvestmentExpired"] = 13] = "InvestmentExpired";
    NotificationType[NotificationType["Vote"] = 14] = "Vote";
})(NotificationType || (exports.NotificationType = NotificationType = {}));
function isNotificationType(value) {
    return typeof value === "number" && Number.isInteger(value) && NotificationType[value] !== undefined;
}
//# sourceMappingURL=Notifications.js.map