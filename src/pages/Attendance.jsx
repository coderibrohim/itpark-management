import { useState } from "react";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";

import { db } from "../firebase/firebase";
import useCollection from "../hooks/useCollection";

// Bugungi sana (YYYY-MM-DD, qurilmaning mahalliy vaqti bilan)
const getToday = () => new Date().toLocaleDateString("en-CA");

function Attendance() {
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [selectedDate, setSelectedDate] = useState(getToday);
  const [savingId, setSavingId] = useState("");

  const {
    data: groups,
    loading: groupsLoading,
    error: groupsError,
  } = useCollection("groups");

  const {
    data: students,
    loading: studentsLoading,
    error: studentsError,
  } = useCollection("students");

  // Faqat tanlangan sanadagi davomat o'qiladi
  const {
    data: attendanceByDate,
    error: attendanceError,
  } = useCollection("attendance", {
    enabled: !!selectedDate,
    where: ["date", "==", selectedDate],
  });

  const fetchError = groupsError || studentsError || attendanceError;

  // Tanlangan guruh (hech narsa tanlanmagan bo'lsa, birinchi guruh)
  const selectedGroup =
    groups.find((group) => group.id === selectedGroupId) || groups[0] || null;

  // Tanlangan guruhdagi studentlar
  const filteredStudents = selectedGroup
    ? students
        .filter((student) => student.group === selectedGroup.name)
        .sort((a, b) => (a.fullName || "").localeCompare(b.fullName || ""))
    : [];

  // Tanlangan guruh + sana bo'yicha davomat
  const selectedAttendance = selectedGroup
    ? attendanceByDate.filter(
        (item) =>
          item.groupId === selectedGroup.id && item.date === selectedDate
      )
    : [];

  // =========================
  // DAVOMATNI BELGILASH (bosilganda Firestore'ga darhol saqlanadi)
  // =========================
  const changeAttendance = async (student, status) => {
    if (!selectedDate) {
      alert("Iltimos, avval sanani tanlang!");
      return;
    }

    if (!selectedGroup) {
      alert("Iltimos, guruhni tanlang!");
      return;
    }

    // Bir student + bir guruh + bir kun = bitta hujjat, shuning uchun dublikat bo'lmaydi
    const recordId = `${selectedDate}_${selectedGroup.id}_${student.id}`;

    try {
      setSavingId(student.id);

      await setDoc(
        doc(db, "attendance", recordId),
        {
          studentId: student.id,
          studentName: student.fullName || "",
          groupId: selectedGroup.id,
          group: selectedGroup.name,
          date: selectedDate,
          status,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      console.error("Davomatni saqlashda xatolik:", error);
      alert("Davomatni saqlashda xatolik yuz berdi!");
    } finally {
      setSavingId("");
    }
  };

  // =========================
  // STATISTICS
  // =========================
  const presentCount = selectedAttendance.filter(
    (item) => item.status === "present"
  ).length;

  const absentCount = selectedAttendance.filter(
    (item) => item.status === "absent"
  ).length;

  const lateCount = selectedAttendance.filter(
    (item) => item.status === "late"
  ).length;

  const markedCount = selectedAttendance.length;

  // =========================
  // UI
  // =========================
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {/* ================= HEADER ================= */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Attendance</h1>

        <p className="mt-1 text-sm text-gray-500">
          Studentlar davomatini boshqarish
        </p>
      </div>

      {/* ================= FILTERS ================= */}
      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          {/* GROUP */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-600">
              Group
            </label>

            <select
              value={selectedGroup?.id || ""}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-blue-500"
            >
              {groups.length === 0 ? (
                <option value="">Guruh mavjud emas</option>
              ) : (
                groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* DATE */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-600">
              Date
            </label>

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-blue-500"
            />
          </div>

          <p className="pb-2 text-sm text-gray-500">
            Davomat tugmalar bosilganda avtomatik saqlanadi.
          </p>
        </div>
      </div>

      {fetchError && (
        <p className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
          Ma'lumotlarni yuklashda xatolik: {fetchError}
        </p>
      )}

      {/* ================= STATISTICS ================= */}
      {selectedDate && (
        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {/* MARKED */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-gray-500">Belgilangan</p>

            <h2 className="mt-1 text-2xl font-bold text-gray-800">
              {markedCount}/{filteredStudents.length}
            </h2>
          </div>

          {/* PRESENT */}
          <div className="rounded-xl border border-green-200 bg-green-50 p-4">
            <p className="text-sm text-green-600">Keldi</p>

            <h2 className="mt-1 text-2xl font-bold text-green-700">
              {presentCount}
            </h2>
          </div>

          {/* ABSENT */}
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-600">Kelmagan</p>

            <h2 className="mt-1 text-2xl font-bold text-red-700">
              {absentCount}
            </h2>
          </div>

          {/* LATE */}
          <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
            <p className="text-sm text-yellow-600">Kechikdi</p>

            <h2 className="mt-1 text-2xl font-bold text-yellow-700">
              {lateCount}
            </h2>
          </div>
        </div>
      )}

      {/* ================= TABLE ================= */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px]">
            {/* TABLE HEAD */}
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  #
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Student
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Group
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Status
                </th>

                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                  Action
                </th>
              </tr>
            </thead>

            {/* TABLE BODY */}
            <tbody>
              {filteredStudents.map((student, index) => {
                const currentAttendance = selectedAttendance.find(
                  (item) => item.studentId === student.id
                );

                return (
                  <tr
                    key={student.id}
                    className="border-t border-gray-100 transition hover:bg-gray-50"
                  >
                    {/* NUMBER */}
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {index + 1}
                    </td>

                    {/* STUDENT */}
                    <td className="px-6 py-4">
                      <span className="font-medium text-gray-800">
                        {student.fullName}
                      </span>
                    </td>

                    {/* GROUP */}
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {student.group}
                    </td>

                    {/* STATUS */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          currentAttendance?.status === "present"
                            ? "bg-green-100 text-green-700"
                            : currentAttendance?.status === "absent"
                            ? "bg-red-100 text-red-700"
                            : currentAttendance?.status === "late"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {currentAttendance?.status === "present"
                          ? "Keldi"
                          : currentAttendance?.status === "absent"
                          ? "Kelmagan"
                          : currentAttendance?.status === "late"
                          ? "Kechikdi"
                          : "Belgilanmagan"}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        {/* PRESENT */}
                        <button
                          onClick={() =>
                            changeAttendance(student, "present")
                          }
                          disabled={savingId === student.id}
                          className="rounded-lg bg-green-100 px-3 py-2 text-sm font-medium text-green-700 transition hover:bg-green-200 disabled:opacity-60"
                        >
                          Keldi
                        </button>

                        {/* ABSENT */}
                        <button
                          onClick={() => changeAttendance(student, "absent")}
                          disabled={savingId === student.id}
                          className="rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-200 disabled:opacity-60"
                        >
                          Kelmagan
                        </button>

                        {/* LATE */}
                        <button
                          onClick={() => changeAttendance(student, "late")}
                          disabled={savingId === student.id}
                          className="rounded-lg bg-yellow-100 px-3 py-2 text-sm font-medium text-yellow-700 transition hover:bg-yellow-200 disabled:opacity-60"
                        >
                          Kechikdi
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {/* STUDENT YO'Q */}
              {filteredStudents.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-10 text-center text-gray-500"
                  >
                    {groupsLoading || studentsLoading
                      ? "Yuklanmoqda..."
                      : !selectedGroup
                      ? "Avval Groups sahifasida guruh yarating."
                      : "Bu guruhda studentlar mavjud emas."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Attendance;
