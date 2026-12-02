import { useEffect, useRef, useState } from "react";
import { doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/auth";
import useCollection from "../hooks/useCollection";

const STATUS_LABELS = {
  present: "Keldi",
  absent: "Kelmagan",
  late: "Kechikdi",
};

const STATUS_STYLES = {
  present: "bg-green-100 text-green-700",
  absent: "bg-red-100 text-red-700",
  late: "bg-yellow-100 text-yellow-700",
};

// Joriy oy (YYYY-MM)
const getCurrentMonth = () => new Date().toLocaleDateString("en-CA").slice(0, 7);

function StudentDashboard() {
  const { user, profile } = useAuth();
  const email = (user?.email || "").toLowerCase();

  const [month, setMonth] = useState(getCurrentMonth);
  const [linkError, setLinkError] = useState("");

  // 1) O'z student yozuvim: email bo'yicha topiladi
  const { data: ownRecords, loading: ownLoading, error: ownError } =
    useCollection("students", {
      enabled: !!email,
      where: ["email", "==", email],
    });

  const me = ownRecords[0] || null;
  const linked = !!me && profile?.studentId === me.id;

  // 1.1) O'zi ro'yxatdan o'tgan student uchun yozuv hali yo'q bo'lsa, avtomatik
  //      yaratamiz (guruhsiz). Admin keyin Students sahifasida guruhga biriktiradi.
  const createdRef = useRef(false);

  useEffect(() => {
    if (ownLoading || ownError || me || !user || !email) return;
    if (createdRef.current) return;
    createdRef.current = true;

    setDoc(doc(db, "students", user.uid), {
      fullName: profile?.fullName || user.displayName || "",
      email,
      phone: "",
      group: "",
      status: "Active",
      createdAt: serverTimestamp(),
    }).catch((error) => {
      console.error("Student yozuvini yaratishda xatolik:", error);
      setLinkError(error.message);
    });
  }, [ownLoading, ownError, me, user, email, profile?.fullName]);

  // 2) users/{uid}.studentId ga bog'lab qo'yamiz (Firestore Rules shu orqali
  //    guruhdoshlar va davomatni o'qishga ruxsat beradi)
  useEffect(() => {
    if (!me || !user || profile?.studentId === me.id) return;

    updateDoc(doc(db, "users", user.uid), { studentId: me.id }).catch(
      (error) => {
        console.error("Student bilan bog'lashda xatolik:", error);
        setLinkError(error.message);
      }
    );
  }, [me, user, profile?.studentId]);

  // 3) Bog'langandan keyin: guruh, guruhdoshlar va o'z davomatim
  const { data: groupRecords } = useCollection("groups", {
    enabled: linked && !!me.group,
    where: ["name", "==", me?.group],
  });

  const { data: groupmates } = useCollection("students", {
    enabled: linked && !!me.group,
    where: ["group", "==", me?.group],
  });

  const { data: myAttendance, error: attendanceError } = useCollection(
    "attendance",
    {
      enabled: linked,
      where: ["studentId", "==", me?.id],
    }
  );

  const group = groupRecords[0] || null;
  const fetchError = ownError || linkError || attendanceError;

  // Tanlangan oy bo'yicha davomat (yangisi tepada)
  const monthAttendance = myAttendance
    .filter((item) => (item.date || "").startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date));

  const count = (status) =>
    monthAttendance.filter((item) => item.status === status).length;

  const presentCount = count("present");
  const absentCount = count("absent");
  const lateCount = count("late");

  const percentage =
    monthAttendance.length > 0
      ? Math.round((presentCount / monthAttendance.length) * 100)
      : 0;

  const sortedGroupmates = [...groupmates].sort((a, b) =>
    (a.fullName || "").localeCompare(b.fullName || "")
  );

  // ---------------- UI ----------------
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>

        <p className="mt-1 text-gray-500">
          Xush kelibsiz, {me?.fullName || profile?.fullName || "student"}!
        </p>
      </div>

      {fetchError && (
        <p className="mb-6 rounded-lg bg-red-100 p-3 text-sm text-red-700">
          Ma'lumotlarni yuklashda xatolik: {fetchError}
        </p>
      )}

      {ownLoading && <p className="text-gray-500">Yuklanmoqda...</p>}

      {!ownLoading && !me && !fetchError && (
        <p className="text-gray-500">Profilingiz tayyorlanmoqda...</p>
      )}

      {me && !me.group && (
        <div className="mb-6 rounded-xl border border-yellow-200 bg-yellow-50 p-5 text-yellow-800">
          <h2 className="font-bold">Siz hali guruhga biriktirilmagansiz</h2>

          <p className="mt-1 text-sm">
            Administrator sizni guruhga qo'shgach, davomat va guruhdoshlaringiz
            shu yerda ko'rinadi.
          </p>
        </div>
      )}

      {me && (
        <div className="space-y-6">
          {/* PROFIL */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-gray-800">Profil</h2>

            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-sm text-gray-500">Ism</dt>
                <dd className="font-medium text-gray-800">{me.fullName}</dd>
              </div>

              <div>
                <dt className="text-sm text-gray-500">Email</dt>
                <dd className="font-medium text-gray-800">{me.email}</dd>
              </div>

              <div>
                <dt className="text-sm text-gray-500">Telefon</dt>
                <dd className="font-medium text-gray-800">
                  {me.phone || "-"}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-gray-500">Guruh</dt>
                <dd className="font-medium text-gray-800">{me.group || "-"}</dd>
              </div>

              <div>
                <dt className="text-sm text-gray-500">O'qituvchi</dt>
                <dd className="font-medium text-gray-800">
                  {group?.teacher || "-"}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-gray-500">Status</dt>
                <dd>
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      me.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {me.status}
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          {/* DAVOMAT */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Davomatim</h2>

                <p className="mt-1 text-sm text-gray-500">
                  Tanlangan oy bo'yicha davomat
                </p>
              </div>

              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value || getCurrentMonth())}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-blue-500"
              />
            </div>

            <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
                <p className="text-sm text-orange-600">Davomat foizi</p>
                <h3 className="mt-1 text-2xl font-bold text-orange-700">
                  {percentage}%
                </h3>
              </div>

              <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                <p className="text-sm text-green-600">Keldi</p>
                <h3 className="mt-1 text-2xl font-bold text-green-700">
                  {presentCount}
                </h3>
              </div>

              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm text-red-600">Kelmagan</p>
                <h3 className="mt-1 text-2xl font-bold text-red-700">
                  {absentCount}
                </h3>
              </div>

              <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
                <p className="text-sm text-yellow-600">Kechikdi</p>
                <h3 className="mt-1 text-2xl font-bold text-yellow-700">
                  {lateCount}
                </h3>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full min-w-[400px]">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">
                      Sana
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {monthAttendance.map((item) => (
                    <tr key={item.id} className="border-t border-gray-100">
                      <td className="px-6 py-3 text-sm text-gray-700">
                        {item.date}
                      </td>

                      <td className="px-6 py-3">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            STATUS_STYLES[item.status] ||
                            "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {STATUS_LABELS[item.status] || item.status}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {monthAttendance.length === 0 && (
                    <tr>
                      <td
                        colSpan="2"
                        className="px-6 py-8 text-center text-gray-500"
                      >
                        Bu oyda davomat belgilanmagan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* GURUHDOSHLAR */}
          {me.group && (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-800">Guruhdoshlar</h2>

            <p className="mt-1 mb-4 text-sm text-gray-500">
              {me.group ? `${me.group} guruhi` : "Guruh biriktirilmagan"}
              {sortedGroupmates.length > 0 &&
                ` · ${sortedGroupmates.length} ta student`}
            </p>

            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sortedGroupmates.map((mate, index) => (
                <li
                  key={mate.id}
                  className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                    {index + 1}
                  </span>

                  <span className="font-medium text-gray-800">
                    {mate.fullName}
                    {mate.id === me.id && (
                      <span className="ml-2 text-xs text-blue-600">(siz)</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          )}
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;
