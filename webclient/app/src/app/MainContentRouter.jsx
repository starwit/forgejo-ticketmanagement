import {Route, Routes, useLocation} from "react-router-dom";
import Navigation from "./commons/navigation/Navigation";
import RepositoryOverview from "./features/repository/RepositoryOverview";
import TicketOverview from "./features/tickets/TicketOverview";

function MainContentRouter() {
    // This needs to be here, because otherwise manual navigation (through `useNavigate()`) does not work properly
    useLocation();

    return (
        <Navigation>
            <Routes>
                <Route path={"/repository/:repositoryId"} element={<TicketOverview />} />
                <Route path="/" element={<RepositoryOverview />} />
            </Routes>
        </Navigation>
    );
}

export default MainContentRouter;
