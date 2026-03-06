import { useEffect } from "react"
import useGlobalReducer from "../hooks/useGlobalReducer"
import { Link } from "react-router-dom"

export const Contact = () => {

    const { store, dispatch } = useGlobalReducer()


    useEffect(() => {

        getAgend(store.slug)
    }, [])

    function createAgend(slug) {
        fetch(`https://playground.4geeks.com/contact/agendas/${slug}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            }
        })
            .then(resp => {
                return resp.json();
            })
            .then(data => {
                getAgend(slug);
                return data
            })
            .catch(error => {
                console.log(error);

            })
    }

    function getAgend(slug) {

        fetch(`https://playground.4geeks.com/contact/agendas/${slug}/contacts`)
            .then(resp => {
                if (resp.ok) {
                    return resp.json();
                }
                createAgend(slug);
            })
            .then(data => {

                dispatch({
                    type: "GET_CONTACTS",
                    payload: { contacts: data.contacts }
                })
            })
            .catch(error => {
                console.log(error);
            })
    }


    function deleteContact(contact_id) {
        fetch(`https://playground.4geeks.com/contact/agendas/${store.slug}/contacts/${contact_id}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            }
        })
            .then(resp => {
                return resp;
            })
            .then(data => {
                getAgend(store.slug)
                return data
            })
            .catch(error => {
                console.log(error);

            })
    }

    const agendList = store.contacts.map((contact) =>
        <div key={contact.id} className="d-flex border container mx-auto p-4">
            <div className="mx-5 d-flex justify-content-center align-items-center">
                <img className="rounded-circle" src="https://placehold.co/150x150" alt="" />
            </div>
            <div className="mx-5">
                <h3>{contact.name}</h3>
                <p>{contact.address}</p>
                <p>{contact.phone}</p>
                <p>{contact.email}</p>
            </div>
            <div className="d-flex justify-content-end w-100 mx-3">
                <button className="btn btn-danger" onClick={() => {
                    deleteContact(contact.id)
                }}>Eliminar</button>
                <Link to={"/edit/" + contact.id }>
                    <button className="btn btn-warning">Editar</button>
                </Link>
            </div>
        </div>
    )

    return (
        <div>
            <Link to="/add">
                <button className="btn btn-success m-4">Add contact</button>
            </Link>
            {agendList}
        </div>
    )
}