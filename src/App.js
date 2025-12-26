import { useEffect, useState, useCallback, useMemo } from "react";
import { db, auth } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  query,
  where,
} from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import Auth from "./Auth";

function App() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [user, setUser] = useState(null);

  // ✅ Memoized collection (fixes ESLint warning)
  const tasksCollection = useMemo(() => collection(db, "tasks"), []);

  // ✅ Fetch user-specific tasks
  const getTasks = useCallback(async () => {
    if (!user) return;

    const q = query(tasksCollection, where("userId", "==", user.uid));
    const data = await getDocs(q);
    setTasks(data.docs.map((d) => ({ ...d.data(), id: d.id })));
  }, [user, tasksCollection]);

  // ✅ Add task
  const addTask = async () => {
    if (!task.trim()) return;

    await addDoc(tasksCollection, {
      title: task,
      completed: false,
      userId: user.uid,
    });

    setTask("");
    getTasks();
  };

  // ✅ Delete task
  const deleteTask = async (id) => {
    await deleteDoc(doc(db, "tasks", id));
    getTasks();
  };

  // ✅ Toggle complete
  const toggleComplete = async (id, completed) => {
    await updateDoc(doc(db, "tasks", id), {
      completed: !completed,
    });
    getTasks();
  };

  // ✅ Update task
  const updateTask = async () => {
    if (!editText.trim()) return;

    await updateDoc(doc(db, "tasks", editId), {
      title: editText,
    });

    setEditId(null);
    setEditText("");
    getTasks();
  };

  // ✅ Logout
  const logout = async () => {
    await signOut(auth);
  };

  // 🔐 AUTH LISTENER WITH EMAIL VERIFICATION CHECK (ADDED)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // 🔁 always reload to get latest verification status
        await currentUser.reload();

        // 🚫 block unverified users
        if (!currentUser.emailVerified) {
          await signOut(auth);
          setUser(null);
          return;
        }
      }
      setUser(currentUser);
    });

    return unsubscribe;
  }, []);

  // ✅ Load tasks on login
  useEffect(() => {
    getTasks();
  }, [getTasks]);

  // ================= UI =================

  if (!user) return <Auth />;

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg shadow-md w-96">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-bold">Todo App</h2>
            <p className="text-sm text-gray-500">
              Welcome, {user.displayName || "User"} 👋
            </p>
          </div>

          <button
            onClick={logout}
            className="text-sm text-red-500 hover:underline"
          >
            Logout
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          <input
            className="flex-1 border p-2 rounded"
            placeholder="Enter task"
            value={task}
            onChange={(e) => setTask(e.target.value)}
          />
          <button
            onClick={addTask}
            className="bg-blue-500 text-white px-4 rounded hover:bg-blue-600"
          >
            Add
          </button>
        </div>

        <ul className="space-y-2">
          {tasks.map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between bg-gray-50 p-2 rounded"
            >
              {editId === t.id ? (
                <>
                  <input
                    className="flex-1 border p-1 rounded"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                  <button onClick={updateTask} className="ml-2 text-green-600">
                    💾
                  </button>
                </>
              ) : (
                <>
                  <span
                    onClick={() => toggleComplete(t.id, t.completed)}
                    className={`flex-1 cursor-pointer ${
                      t.completed ? "line-through text-gray-400" : ""
                    }`}
                  >
                    {t.title}
                  </span>

                  <button
                    onClick={() => {
                      setEditId(t.id);
                      setEditText(t.title);
                    }}
                    className="mx-1"
                  >
                    ✏️
                  </button>

                  <button
                    onClick={() => deleteTask(t.id)}
                    className="text-red-500"
                  >
                    🗑
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;
