import { useNavigate } from 'react-router-dom'
import { getTasks } from '../services/api.service'
import '../index.css'

{/*
TOdO:
    #1.Capacidade de adicionar e guardar task
     ##1.1.Adicionar&Guardar
     ##1.2.Vizualizar?
    #2.Confirmar se outro user com permissoes de ve o task (no need for real time)
    #3.Alterar estado da task e atribuir user
     ##3.1.Defenir estado e para que serve
     ##3.2.Atribuir user?
    #Delete
*/}

function Tasks({ user, onLogout }){
    const navigate = useNavigate()


    return (
        <>
        <div>
            <h1>TASKS</h1>

        </div>
        </>
    )
}
export default Tasks