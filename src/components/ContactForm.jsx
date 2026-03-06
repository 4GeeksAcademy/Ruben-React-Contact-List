import { Link } from "react-router-dom";
import PropTypes from "prop-types";

export default function ContactForm({ onSubmitFunction, values }) {

    console.log(values);
    

    return (
        <form className="container mx-auto my-5" onSubmit={(e) => {
            onSubmitFunction(e)
        }}>
            <h1 className="text-center">Add a new contact</h1>
            <div className="mb-3">
                <label className="form-label">Full name</label>
                <input type="text" className="form-control" id="fullName" placeholder="Full name" defaultValue={values.name} />
            </div>
            <div className="mb-3">
                <label className="form-label">Email</label>
                <input type="text" className="form-control" id="email" placeholder="Email" defaultValue={values.email} />
            </div>
            <div className="mb-3">
                <label className="form-label">Phone</label>
                <input type="text" className="form-control" id="phone" placeholder="Phone" defaultValue={values.phone} />
            </div>
            <div className="mb-3">
                <label className="form-label">Address</label>
                <input type="text" className="form-control" id="address" placeholder="Address" defaultValue={values.address} />
            </div>
            <button className="btn btn-primary">Submit</button>
            <Link to="/"><p>or get back to contact list</p></Link>
        </form>
    )
}

ContactForm.propTypes = {
    onSubmitFunction: PropTypes.func.isRequired,
    values: PropTypes.object,
};

ContactForm.defaultProps = {
    values: {
        name: "",
        email: "",
        phone: "",
        address: ""
    }
};