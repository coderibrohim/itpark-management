import { useState } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";

import { db } from "../firebase/firebase";
import useCollection from "../hooks/useCollection";

const emptyForm = {
  name: "",
  teacher: "",
  status: "Active",
};

const Groups = () => {
  const {
    data: groups,
    loading,
    error: fetchError,
  } = useCollection("groups");
  const { data: teachers } = useCollection("teachers");
  const { data: students } = useCollection("students");

  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState(emptyForm);
  const [editingGroup, setEditingGroup] = useState(null);
  const [saving, setSaving] = useState(false);

  // Guruhdagi studentlar soni Students kolleksiyasidan avtomatik hisoblanadi
  const countStudents = (groupName) =>
    students.filter((student) => student.group === groupName).length;

  // Add / Edit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.teacher) {
      alert("Iltimos, barcha maydonlarni to'ldiring!");
      return;
    }

    const name = formData.name.trim();

    const duplicate = groups.some(
      (item) =>
        item.name.toLowerCase() === name.toLowerCase() &&
        item.id !== editingGroup?.id
    );

    if (duplicate) {
      alert("Bunday nomli guruh allaqachon mavjud!");
      return;
    }

    const payload = { ...formData, name };

    try {
      setSaving(true);

      if (editingGroup) {
        // Studentlar guruhga nom orqali bog'langan: guruh nomi o'zgarsa,
        // studentlardagi nom ham bir vaqtda yangilanadi
        const batch = writeBatch(db);

        batch.update(doc(db, "groups", editingGroup.id), payload);

        if (editingGroup.name !== name) {
          students
            .filter((student) => student.group === editingGroup.name)
            .forEach((student) => {
              batch.update(doc(db, "students", student.id), { group: name });
            });
        }

        await batch.commit();
      } else {
        await addDoc(collection(db, "groups"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      closeModal();
    } catch (error) {
      console.error("Group saqlashda xatolik:", error);
      alert("Guruhni saqlashda xatolik yuz berdi!");
    } finally {
      setSaving(false);
    }
  };

  // Search
  const filteredGroups = groups
    .filter((item) =>
      (item.name || "").toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""));

  // Delete
  const deleteGroup = async (group) => {
    const studentsCount = countStudents(group.name);

    const confirmDelete = window.confirm(
      studentsCount > 0
        ? `Bu guruhda ${studentsCount} ta student bor. Baribir o'chirmoqchimisiz?`
        : "Haqiqatan ham bu guruhni o'chirmoqchimisiz?"
    );

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "groups", group.id));
    } catch (error) {
      console.error("Group o'chirishda xatolik:", error);
      alert("Guruhni o'chirishda xatolik yuz berdi!");
    }
  };

  // Edit
  const handleEdit = (group) => {
    setEditingGroup(group);

    setFormData({
      name: group.name || "",
      teacher: group.teacher || "",
      status: group.status || "Active",
    });

    setIsOpen(true);
  };

  // Modalni yopish
  const closeModal = () => {
    setIsOpen(false);
    setEditingGroup(null);
    setFormData(emptyForm);
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-gray-500">Groups yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Groups
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            O'quv guruhlarini boshqarish
          </p>
        </div>

        <button
          onClick={() => setIsOpen(true)}
          className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700"
        >
          + Add Group
        </button>
      </div>

      {fetchError && (
        <p className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
          Guruhlarni yuklashda xatolik: {fetchError}
        </p>
      )}

      {/* Search */}
      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <input
          type="text"
          placeholder="Search groups..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-blue-500"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px]">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Group Name
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Teacher
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Students
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Status
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredGroups.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-gray-100 transition hover:bg-gray-50"
                >
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-800">
                      {item.name}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {item.teacher}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {countStudents(item.name)}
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
                        onClick={() => deleteGroup(item)}
                        className="rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-200"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredGroups.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-10 text-center text-gray-500"
                  >
                    Guruh topilmadi.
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
                  {editingGroup ? "Edit Group" : "Add Group"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Guruh ma'lumotlarini kiriting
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
              {/* Group name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Group Name
                </label>

                <input
                  type="text"
                  placeholder="Masalan: React N13"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              {/* Teacher */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Teacher
                </label>

                <select
                  value={formData.teacher}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      teacher: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-blue-500"
                >
                  <option value="">O'qituvchini tanlang</option>

                  {teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.fullName}>
                      {teacher.fullName}
                    </option>
                  ))}

                  {/* O'qituvchi o'chirilgan bo'lsa ham eski qiymat yo'qolmasin */}
                  {formData.teacher &&
                    !teachers.some((t) => t.fullName === formData.teacher) && (
                      <option value={formData.teacher}>
                        {formData.teacher}
                      </option>
                    )}
                </select>

                {teachers.length === 0 && (
                  <p className="mt-1 text-xs text-yellow-700">
                    Avval Teachers sahifasida o'qituvchi qo'shing.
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
                  {saving ? "Saving..." : editingGroup ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Groups;

