import { useState } from "react";

import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase/firebase";
import useCollection from "../hooks/useCollection";

const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  group: "",
  status: "Active",
};

const Students = () => {
  const {
    data: students,
    loading,
    error: fetchError,
  } = useCollection("students");
  const { data: groups } = useCollection("groups");

  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState(emptyForm);

  // Modalni yopish
  const closeModal = () => {
    setIsOpen(false);
    setEditingStudent(null);

    setFormData(emptyForm);
  };

  // Search
  const filteredStudents = students
    .filter((item) =>
      (item.fullName || "").toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => (a.fullName || "").localeCompare(b.fullName || ""));

  // Add / Edit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.fullName.trim() ||
      !formData.phone.trim() ||
      !formData.group
    ) {
      alert("Iltimos, barcha maydonlarni to'ldiring!");
      return;
    }

    const email = formData.email.trim().toLowerCase();

    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      alert("Email manzili noto'g'ri!");
      return;
    }

    const payload = {
      ...formData,
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim(),
      email,
    };

    try {
      setSaving(true);

      if (editingStudent) {
        await updateDoc(doc(db, "students", editingStudent.id), payload);
      } else {
        await addDoc(collection(db, "students"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      closeModal();
    } catch (error) {
      console.error("Student saqlashda xatolik:", error);
      alert("Studentni saqlashda xatolik yuz berdi!");
    } finally {
      setSaving(false);
    }
  };

  // Delete
  const deleteStudent = async (id) => {
    const confirmDelete = window.confirm(
      "Haqiqatan ham bu studentni o'chirmoqchimisiz?"
    );

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "students", id));
    } catch (error) {
      console.error("Student o'chirishda xatolik:", error);
      alert("Student o'chirishda xatolik yuz berdi!");
    }
  };

  // Edit
  const handleEdit = (student) => {
    setEditingStudent(student);

    setFormData({
      fullName: student.fullName || "",
      email: student.email || "",
      phone: student.phone || "",
      group: student.group || "",
      status: student.status || "Active",
    });

    setIsOpen(true);
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-gray-500">Students yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Students</h1>
          <p className="mt-1 text-sm text-gray-500">Studentlarni boshqarish</p>
        </div>

        <button
          onClick={() => setIsOpen(true)}
          className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700"
        >
          + Add Student
        </button>
      </div>

      {fetchError && (
        <p className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
          Studentlarni yuklashda xatolik: {fetchError}
        </p>
      )}

      {/* Search */}
      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <input
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-500"
          type="text"
          placeholder="Search students..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px]">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Name
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Email
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Phone Number
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Group
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Status
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-gray-100 transition hover:bg-gray-50"
                >
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-800">
                      {item.fullName}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {item.email || "-"}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {item.phone}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {item.group || (
                      <span className="text-yellow-700">Guruhsiz</span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="rounded-lg bg-blue-100 px-3 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-200"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteStudent(item.id)}
                        className="rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-200"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="px-6 py-10 text-center text-gray-500"
                  >
                    Student topilmadi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            {/* Modal Header */}
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  {editingStudent ? "Edit Student" : "Add Student"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Student ma'lumotlarini kiriting
                </p>
              </div>

              <button
                onClick={closeModal}
                className="text-2xl text-gray-400 transition hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Full Name
                </label>

                <input
                  type="text"
                  placeholder="Masalan: Ali Valiyev"
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      fullName: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              {/* Email */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Email
                </label>

                <input
                  type="email"
                  placeholder="student@gmail.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      email: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Student shu email bilan ro'yxatdan o'tsa, o'z ma'lumotlarini
                  ko'ra oladi. O'zi ro'yxatdan o'tgan studentlar bu yerda
                  "Guruhsiz" bo'lib ko'rinadi.
                </p>
              </div>

              {/* Phone */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Phone
                </label>

                <input
                  type="text"
                  placeholder="+998 90 123 45 67"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      phone: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              {/* Group */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Group
                </label>

                <select
                  value={formData.group}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      group: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-blue-500"
                >
                  <option value="">Guruhni tanlang</option>

                  {groups.map((group) => (
                    <option key={group.id} value={group.name}>
                      {group.name}
                    </option>
                  ))}

                  {/* Guruh o'chirilgan bo'lsa ham eski qiymat yo'qolmasin */}
                  {formData.group &&
                    !groups.some((g) => g.name === formData.group) && (
                      <option value={formData.group}>{formData.group}</option>
                    )}
                </select>

                {groups.length === 0 && (
                  <p className="mt-1 text-xs text-yellow-700">
                    Avval Groups sahifasida guruh yarating.
                  </p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Status
                </label>

                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-blue-500"
                >
                  <option value="Active">Active</option>
                  <option value="Offline">Offline</option>
                </select>
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg bg-gray-100 px-5 py-2.5 font-medium text-gray-700 transition hover:bg-gray-200"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingStudent ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
