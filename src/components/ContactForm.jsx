import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";

const EMPTY_ERRORS = {};

const getInitialFormState = (initialValues) => ({
    address: initialValues?.address || "",
    email: initialValues?.email || "",
    name: initialValues?.name || "",
    phone: initialValues?.phone || ""
});

export default function ContactForm({
    cancelLabel,
    initialValues,
    isSubmitting,
    onSubmit,
    serverError,
    submitLabel,
    title
}) {
    const [formValues, setFormValues] = useState(getInitialFormState(initialValues));
    const [formErrors, setFormErrors] = useState(EMPTY_ERRORS);

    useEffect(() => {
        setFormValues(getInitialFormState(initialValues));
        setFormErrors(EMPTY_ERRORS);
    }, [initialValues]);

    const handleChange = ({ target }) => {
        const { name, value } = target;

        setFormValues((currentValues) => ({
            ...currentValues,
            [name]: value
        }));

        if (formErrors[name]) {
            setFormErrors((currentErrors) => ({
                ...currentErrors,
                [name]: ""
            }));
        }
    };

    const validateForm = () => {
        const nextErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formValues.name.trim()) nextErrors.name = "Full name is required.";
        if (!formValues.email.trim()) {
            nextErrors.email = "Email is required.";
        } else if (!emailRegex.test(formValues.email.trim())) {
            nextErrors.email = "Please enter a valid email.";
        }
        if (!formValues.phone.trim()) nextErrors.phone = "Phone is required.";
        if (!formValues.address.trim()) nextErrors.address = "Address is required.";

        setFormErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) return;

        await onSubmit({
            address: formValues.address.trim(),
            email: formValues.email.trim(),
            name: formValues.name.trim(),
            phone: formValues.phone.trim()
        });
    };

    return (
        <div className="form-shell">
            <form onSubmit={handleSubmit}>
                <h1 className="text-center mb-4">{title}</h1>

                {serverError && (
                    <div className="alert alert-danger" role="alert">
                        {serverError}
                    </div>
                )}

                <div className="mb-3">
                    <label className="form-label" htmlFor="name">Full name</label>
                    <input
                        className={`form-control ${formErrors.name ? "is-invalid" : ""}`}
                        id="name"
                        name="name"
                        onChange={handleChange}
                        placeholder="Full name"
                        type="text"
                        value={formValues.name}
                    />
                    {formErrors.name && <div className="invalid-feedback">{formErrors.name}</div>}
                </div>

                <div className="mb-3">
                    <label className="form-label" htmlFor="email">Email</label>
                    <input
                        className={`form-control ${formErrors.email ? "is-invalid" : ""}`}
                        id="email"
                        name="email"
                        onChange={handleChange}
                        placeholder="Email"
                        type="email"
                        value={formValues.email}
                    />
                    {formErrors.email && <div className="invalid-feedback">{formErrors.email}</div>}
                </div>

                <div className="mb-3">
                    <label className="form-label" htmlFor="phone">Phone</label>
                    <input
                        className={`form-control ${formErrors.phone ? "is-invalid" : ""}`}
                        id="phone"
                        name="phone"
                        onChange={handleChange}
                        placeholder="Phone"
                        type="text"
                        value={formValues.phone}
                    />
                    {formErrors.phone && <div className="invalid-feedback">{formErrors.phone}</div>}
                </div>

                <div className="mb-3">
                    <label className="form-label" htmlFor="address">Address</label>
                    <input
                        className={`form-control ${formErrors.address ? "is-invalid" : ""}`}
                        id="address"
                        name="address"
                        onChange={handleChange}
                        placeholder="Address"
                        type="text"
                        value={formValues.address}
                    />
                    {formErrors.address && <div className="invalid-feedback">{formErrors.address}</div>}
                </div>

                <button className="btn btn-primary w-100" disabled={isSubmitting} type="submit">
                    {isSubmitting ? "Saving..." : submitLabel}
                </button>
                <Link className="d-block text-center mt-3" to="/">
                    {cancelLabel}
                </Link>
            </form>
        </div>
    );
}

ContactForm.propTypes = {
    cancelLabel: PropTypes.string,
    initialValues: PropTypes.shape({
        address: PropTypes.string,
        email: PropTypes.string,
        name: PropTypes.string,
        phone: PropTypes.string
    }),
    isSubmitting: PropTypes.bool.isRequired,
    onSubmit: PropTypes.func.isRequired,
    serverError: PropTypes.string,
    submitLabel: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired
};

ContactForm.defaultProps = {
    cancelLabel: "or get back to contact list",
    initialValues: {
        address: "",
        email: "",
        name: "",
        phone: ""
    },
    serverError: null
};
