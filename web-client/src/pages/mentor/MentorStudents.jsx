import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJSON, postJSON } from "../../utils/api";
import { useNavigate } from "react-router-dom";

export default function MentorStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mentorId, setMentorId] = useState(null);

  // modal states
  const [showModal, setShowModal] = useState(false);

  // form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const me = await getJSON(`/api/auth/me`);
        setMentorId(me._id);

        const res = await getJSON(`/api/mentors/${me._id}`);
        setStudents(res.students || []);
      } catch (err) {
        console.error(err);
        alert("Failed to load students");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await postJSON(`/api/mentors/${mentorId}/students`, {
        name,
        email,
        password,
      });

      setStudents((s) => [
        ...s,
        { id: res.student.id, name: res.student.name, email: res.student.email },
      ]);

      setName("");
      setEmail("");
      setPassword("");
      setShowModal(false);
    } catch (err) {
      console.error(err);
      alert(err?.body?.error || "Failed to add student");
    }
  };

  if (loading)
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-linear-120 from-blue-600 to-cyan-400 text-white text-xl">
        Loading students...
      </div>
    );

  return (
    <div className="w-full min-h-screen bg-linear-120 from-blue-600 to-cyan-400">
      
      {/* NAVBAR */}
      <nav className="w-full bg-white shadow-md px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/mentor/dashboard")}>
          <img src="/logo.png" alt="logo" className="h-14" />
          <h1 className="text-xl font-semibold text-gray-700">My Students</h1>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          + Add Student
        </button>
      </nav>

      {/* PAGE CONTENT */}
      <div className="p-6 max-w-5xl mx-auto mt-6">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Students List
          </h2>

          {students.length === 0 ? (
            <p className="text-gray-600">No students added yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100 text-left">
                    <th className="p-3 font-medium text-gray-700">Name</th>
                    <th className="p-3 font-medium text-gray-700">Email</th>
                    <th className="p-3 font-medium text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr
                      key={s._id || s.id || i}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="p-3">{s.name}</td>
                      <td className="p-3">{s.email}</td>
                      <td className="p-3">
                        <Link
                          to={`/mentor/students/${s._id || s.id}`}
                          className="text-blue-600 hover:underline"
                        >
                          View Profile
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ADD STUDENT MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4 text-gray-800">
              Add New Student
            </h3>

            <form onSubmit={handleAdd} className="space-y-4">
              <input
                className="border border-gray-300 p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Student Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <input
                className="border border-gray-300 p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Student Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                className="border border-gray-300 p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Temporary Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                >
                  Create Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
