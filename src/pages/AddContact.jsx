import { useState, useEffect } from "react";
import ContactForm from "../components/ContactForm"
import useGlobalReducer from "../hooks/useGlobalReducer"
import { useParams } from "react-router-dom";
import Swal from "sweetalert2";

export const AddContact = () => {

    const { store, dispatch } = useGlobalReducer();
    const [editContent, setContent] = useState();
    const { contactID } = useParams();

    useEffect(() => {
        if (contactID) {
            const contactObjet = store.contacts.find(
                contact => contact.id === parseInt(contactID)
            );

            setContent(contactObjet)
            return
        }
        setContent("")
    })

    function addContact(e) {
        e.preventDefault()
        const bodyData = {
            "name": e.target[0].value,
            "phone": e.target[2].value,
            "email": e.target[1].value,
            "address": e.target[3].value
        }

        e.target[0].value = ""
        e.target[1].value = ""
        e.target[2].value = ""
        e.target[3].value = ""

        fetch(`https://playground.4geeks.com/contact/agendas/${store.slug}/contacts`, {
            method: "POST",
            body: JSON.stringify(bodyData),
            headers: {
                "Content-Type": "application/json",
            }
        })
            .then(resp => {
                if (resp.ok) {
                    return resp.json();
                }
            })
            .then(data => {
                Swal.fire({
                    title: "Contacto creado correctamente",
                    icon: "success"
                })
                return data
            })
            .catch(error => {
                Swal.fire({
                    title: "Ha surgido un problema al crear el usuario",
                    text: error,
                    icon: "error"
                })
            })

    }

    function editFunction(e) {
        e.preventDefault()
        const bodyData = {
            "name": e.target[0].value,
            "phone": e.target[2].value,
            "email": e.target[1].value,
            "address": e.target[3].value
        }

        e.target[0].value = ""
        e.target[1].value = ""
        e.target[2].value = ""
        e.target[3].value = ""

        fetch(`https://playground.4geeks.com/contact/agendas/${store.slug}/contacts/${contactID}`, {
            method: "PUT",
            body: JSON.stringify(bodyData),
            headers: {
                "Content-Type": "application/json",
            }
        })
            .then(resp => {
                if (resp.ok) {
                    return resp.json();
                }
            })
            .then(data => {
                Swal.fire({
                    title: "Contacto actualizado correctamente",
                    icon: "success"
                })
                return data
            })
            .catch(error => {
                Swal.fire({
                    title: "Ha surgido un problema al actualizar el usuario",
                    text: error,
                    icon: "error"
                })
            })

    }



    const output = (contactID ? <ContactForm onSubmitFunction={editFunction} values={editContent} title="Editar el contacto" /> : <ContactForm onSubmitFunction={addContact} />)
    console.log(output);


    return (
        output
    )
}