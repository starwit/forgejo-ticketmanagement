import {useCallback, useEffect, useState} from "react";

/** Collapsed milestones ("m<id>") and issues ("i<number>"), kept per repository in localStorage. */
export default function useCollapsedState(repositoryId) {
    const storageKey = "ticketmanagement-collapsed-" + repositoryId;
    const [collapsed, setCollapsed] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(storageKey)) || {};
        } catch {
            return {};
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(collapsed));
        } catch {
            // localStorage not available
        }
    }, [storageKey, collapsed]);

    const toggle = useCallback(key => setCollapsed(c => ({...c, [key]: !c[key]})), []);
    const expand = useCallback(key => setCollapsed(c => ({...c, [key]: false})), []);

    return {collapsed, setCollapsed, toggle, expand};
}
