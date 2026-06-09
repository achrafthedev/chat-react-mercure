import React from "react";
import DeleteAllButton from "./DeleteAllButton";
import { Notification } from "../Discussion/Discussion";

interface DisplayNotificationsProps {
    showNotifications: () => void;
    deleteAllNotifications: () => void;
    notifications: Notification[];
}

const DisplayNotifications: React.FC<DisplayNotificationsProps> = ({notifications, deleteAllNotifications}) => {
    return(
        <div>
          {notifications.length > 0 ? (
            <div className="bg-indigo-950 p-4 text-white h-64 text-sm overflow-auto space-y-4 rounded-lg text-left">
              {notifications.map(notification => {
                return <p key={notification._id} className="border-b border-indigo-900/40 pb-2 last:border-b-0">{notification.message}</p>
              })}
              <div className="pt-2">
                <DeleteAllButton buttonFunction={deleteAllNotifications} buttonName="Tout supprimer"></DeleteAllButton>
              </div>
            </div>
          ) : (
            <div className="bg-indigo-950 p-4 text-indigo-200 text-sm rounded-lg text-center font-medium">
              Pas de nouvelles notifications
            </div>
          )}
        </div>
    ) 
}

export default DisplayNotifications;