import useCollection from "../hooks/useCollection";
import { useAuth } from "../context/auth";
import StudentDashboard from "./StudentDashboard";

// Bugungi sana (YYYY-MM-DD, qurilmaning mahalliy vaqti bilan)
const getToday = () => new Date().toLocaleDateString("en-CA");

function Dashboard() {
  const { role } = useAuth();
  const isStaff = role === "admin" || role === "teacher";

  const today = getToday();

  // Student roli Students/Groups/Attendance kolleksiyalarini o'qiy olmaydi
  const { data: students, error: studentsError } = useCollection("students", {
    enabled: isStaff,
  });
  const { data: groups, error: groupsError } = useCollection("groups", {
    enabled: isStaff,
  });
  const { data: teachers, error: teachersError } = useCollection("teachers", {
    enabled: role === "admin",
  });
  const { data: todayAttendance, error: attendanceError } = useCollection(
    "attendance",
    { enabled: isStaff, where: ["date", "==", today] }
  );

  const fetchError =
    studentsError || groupsError || teachersError || attendanceError;

  // Bugun kelganlar
  const presentCount = todayAttendance.filter(
    (item) => item.status === "present"
  ).length;

  // Bugungi umumiy davomat foizi
  const attendancePercentage =
    todayAttendance.length > 0
      ? Math.round((presentCount / todayAttendance.length) * 100)
      : 0;

  if (!isStaff) {
    return <StudentDashboard />;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>

        <p className="mt-1 text-gray-500">
          IT Park boshqaruv tizimiga xush kelibsiz
        </p>
      </div>

      {fetchError && (
        <p className="mb-6 rounded-lg bg-red-100 p-3 text-sm text-red-700">
          Ma'lumotlarni yuklashda xatolik: {fetchError}
        </p>
      )}

      {/* Statistics Cards */}
      <div
        className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${
          role === "admin" ? "lg:grid-cols-4" : "lg:grid-cols-3"
        }`}
      >
        {/* Students */}
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Students</p>

              <h2 className="mt-2 text-3xl font-bold text-gray-800">
                {students.length}
              </h2>

              <p className="mt-2 text-sm text-blue-600">Jami studentlar</p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-2xl">
              🎓
            </div>
          </div>
        </div>

        {/* Teachers (faqat admin) */}
        {role === "admin" && (
          <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Teachers</p>

                <h2 className="mt-2 text-3xl font-bold text-gray-800">
                  {teachers.length}
                </h2>

                <p className="mt-2 text-sm text-green-600">
                  Jami o'qituvchilar
                </p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-green-100 text-2xl">
                👨‍🏫
              </div>
            </div>
          </div>
        )}

        {/* Groups */}
        <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Groups</p>

              <h2 className="mt-2 text-3xl font-bold text-gray-800">
                {groups.length}
              </h2>

              <p className="mt-2 text-sm text-purple-600">Jami guruhlar</p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-purple-100 text-2xl">
              📚
            </div>
          </div>
        </div>

        {/* Attendance */}
        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Today's Attendance
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-800">
                {attendancePercentage}%
              </h2>

              <p className="mt-2 text-sm text-orange-600">
                {presentCount} ta keldi
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-orange-100 text-2xl">
              📊
            </div>
          </div>
        </div>
      </div>

      {/* Group Attendance */}
      <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">Group Attendance</h2>

          <p className="mt-1 text-sm text-gray-500">
            Bugungi har bir guruhning davomat ko'rsatkichi
          </p>
        </div>

        <div className="space-y-5">
          {groups.length === 0 ? (
            <p className="text-gray-500">Hozircha guruhlar mavjud emas.</p>
          ) : (
            groups.map((group) => {
              // Faqat shu guruh uchun bugungi davomat
              const groupAttendance = todayAttendance.filter(
                (item) => item.groupId === group.id
              );

              const groupPresentCount = groupAttendance.filter(
                (item) => item.status === "present"
              ).length;

              const groupPercentage =
                groupAttendance.length > 0
                  ? Math.round((groupPresentCount / groupAttendance.length) * 100)
                  : 0;

              return (
                <div
                  key={group.id}
                  className="rounded-xl border border-gray-100 bg-gray-50 p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {group.name}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {groupPresentCount} / {groupAttendance.length} ta keldi
                      </p>
                    </div>

                    <span className="text-lg font-bold text-blue-600">
                      {groupPercentage}%
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-500"
                      style={{ width: `${groupPercentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
