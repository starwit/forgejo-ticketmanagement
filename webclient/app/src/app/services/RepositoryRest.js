import axios from "axios";
import CrudRest from "./CrudRest";

class RepositoryRest extends CrudRest {
    constructor() {
        super(window.location.pathname + "api/repositories");
    }

    overview(id) {
        return axios.get(this.baseUrl + "/" + id + "/overview");
    }

    sync(id, accessToken, rememberToken) {
        return axios.post(this.baseUrl + "/" + id + "/sync", {accessToken: accessToken || null, rememberToken: !!rememberToken});
    }

    forgetToken(id) {
        return axios.delete(this.baseUrl + "/" + id + "/token");
    }

    createDemo() {
        return axios.post(this.baseUrl + "/demo");
    }
}

export default RepositoryRest;
