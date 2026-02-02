import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import scheduleData from "@/data/schedule.json";

type ScheduleDay = {
  date: string;
  dayOfWeek: string;
  classes: Array<{
    time: string;
    subject: string;
    type: string;
  }>;
};

type SubjectInfo = {
  department: string;
  location: string;
};

export default function Home() {
  const schedule: ScheduleDay[] = scheduleData.schedule;
  const subjects: Record<string, SubjectInfo> = scheduleData.subjects;

  // Определить сегодняшнюю дату
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Найти индекс сегодняшнего дня в расписании
  const todayIndex = useMemo(() => {
    return schedule.findIndex((day) => {
      const dayDate = new Date(day.date);
      dayDate.setHours(0, 0, 0, 0);
      return dayDate.getTime() === today.getTime();
    });
  }, [schedule, today]);

  const [selectedDayIndex, setSelectedDayIndex] = useState(todayIndex >= 0 ? todayIndex : 0);

  const currentDay = schedule[selectedDayIndex];

  const handlePrevDay = () => {
    if (selectedDayIndex > 0) {
      setSelectedDayIndex(selectedDayIndex - 1);
    }
  };

  const handleNextDay = () => {
    if (selectedDayIndex < schedule.length - 1) {
      setSelectedDayIndex(selectedDayIndex + 1);
    }
  };

  const isToday = useMemo(() => {
    if (!currentDay) return false;
    const dayDate = new Date(currentDay.date);
    dayDate.setHours(0, 0, 0, 0);
    return dayDate.getTime() === today.getTime();
  }, [currentDay, today]);

  // Получить дни текущего месяца для календаря
  const calendarDays = useMemo(() => {
    const currentDate = new Date(currentDay.date);
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  }, [currentDay]);

  const handleCalendarDayClick = (date: Date | null) => {
    if (!date) return;
    date.setHours(0, 0, 0, 0);

    const index = schedule.findIndex((day) => {
      const dayDate = new Date(day.date);
      dayDate.setHours(0, 0, 0, 0);
      return dayDate.getTime() === date.getTime();
    });

    if (index >= 0) {
      setSelectedDayIndex(index);
    }
  };

  // Определить, очная ли лекция (есть место проведения в расписании)
  const isInPersonLecture = (subject: string): boolean => {
    return subjects[subject]?.location?.length > 0;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="border-b border-blue-100 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <Calendar className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Расписание занятий</h1>
              <p className="text-gray-600 text-sm">2 курс, 1 поток, Лечебное дело</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Calendar Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-sm">Календарь</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center font-semibold text-sm">
                    {new Date(currentDay.date).toLocaleDateString("ru-RU", {
                      month: "long",
                      year: "numeric",
                    })}
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-xs">
                    {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((day) => (
                      <div key={day} className="text-center font-semibold text-gray-600 py-1">
                        {day}
                      </div>
                    ))}

                    {calendarDays.map((date, idx) => {
                      const isSelected =
                        date &&
                        new Date(currentDay.date).toDateString() === date.toDateString();
                      const hasClasses =
                        date &&
                        schedule.some(
                          (day) =>
                            new Date(day.date).toDateString() === date.toDateString() &&
                            day.classes.length > 0
                        );

                      return (
                        <button
                          key={idx}
                          onClick={() => handleCalendarDayClick(date)}
                          disabled={!date}
                          className={`py-2 text-xs font-medium rounded transition-colors ${
                            !date
                              ? "text-gray-300"
                              : isSelected
                                ? "bg-blue-600 text-white"
                                : hasClasses
                                  ? "bg-blue-100 text-blue-900 hover:bg-blue-200"
                                  : "text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          {date?.getDate()}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Schedule Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Date Navigation */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Выберите день</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between gap-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handlePrevDay}
                    disabled={selectedDayIndex === 0}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>

                  <div className="flex-1 text-center">
                    <div className="text-xl font-semibold text-gray-900">
                      {new Date(currentDay.date).toLocaleDateString("ru-RU", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                    {isToday && (
                      <Badge className="mt-2 bg-green-100 text-green-800 hover:bg-green-100">
                        Сегодня
                      </Badge>
                    )}
                  </div>

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleNextDay}
                    disabled={selectedDayIndex === schedule.length - 1}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Schedule Table */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Расписание на день</CardTitle>
              </CardHeader>
              <CardContent>
                {currentDay.classes.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>В этот день нет занятий</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {currentDay.classes.map((cls, idx) => {
                      const subjectInfo = subjects[cls.subject];
                      const isInPerson = isInPersonLecture(cls.subject);
                      const isLecture = cls.type === "Лекция";

                      return (
                        <div
                          key={idx}
                          className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-mono font-semibold text-blue-600 text-sm">
                                  {cls.time}
                                </span>
                                {isLecture && (
                                  <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 text-xs">
                                    {isInPerson ? "Очная лекция" : "Заочная лекция"}
                                  </Badge>
                                )}
                              </div>
                              <p className="font-medium text-gray-900 break-words">
                                {cls.subject}
                              </p>
                            </div>

                            {subjectInfo && (
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex-shrink-0"
                                  >
                                    <MapPin className="w-4 h-4 mr-1" />
                                    Корпус
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-80">
                                  <div className="space-y-3">
                                    <div>
                                      <p className="text-xs font-semibold text-gray-600 mb-1">
                                        Кафедра
                                      </p>
                                      <p className="text-sm text-gray-900">
                                        {subjectInfo.department}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-semibold text-gray-600 mb-1">
                                        Адрес
                                      </p>
                                      <p className="text-sm text-gray-900 break-words">
                                        {subjectInfo.location}
                                      </p>
                                    </div>
                                  </div>
                                </PopoverContent>
                              </Popover>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white/50 mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-gray-600">
          <p>Расписание занятий • Весенний семестр 2025-2026</p>
        </div>
      </footer>
    </div>
  );
}
