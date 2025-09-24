// Access simulation logic

function parseTimeToMinutes(timeStr) {
  const [hh, mm] = timeStr.split(":").map(Number);
  return hh * 60 + mm;
}

const ROOMS = {
  ServerRoom: {
    minAccessLevel: 2,
    open: parseTimeToMinutes("09:00"),
    close: parseTimeToMinutes("11:00"),
    cooldownMinutes: 15,
  },
  Vault: {
    minAccessLevel: 3,
    open: parseTimeToMinutes("09:00"),
    close: parseTimeToMinutes("10:00"),
    cooldownMinutes: 30,
  },
  "R&D Lab": {
    minAccessLevel: 1,
    open: parseTimeToMinutes("08:00"),
    close: parseTimeToMinutes("12:00"),
    cooldownMinutes: 10,
  },
};

export function simulateAccess(employees) {
  if (!Array.isArray(employees)) {
    throw new Error("Invalid input: employees must be an array");
  }

  // Sort by request time ascending for correct cooldown evaluation
  const sorted = [...employees].sort((a, b) =>
    parseTimeToMinutes(a.request_time) - parseTimeToMinutes(b.request_time)
  );

  // Map: `${id}::${room}` -> last granted time in minutes
  const lastGrantByEmployeeRoom = new Map();

  const results = sorted.map((emp) => {
    const { id, access_level, request_time, room } = emp;
    const roomConf = ROOMS[room];
    const t = parseTimeToMinutes(request_time);

    if (!roomConf) {
      return {
        ...emp,
        decision: "Denied",
        reason: `Denied: Unknown room ${room}`,
      };
    }

    if (typeof access_level !== "number" || access_level < roomConf.minAccessLevel) {
      return {
        ...emp,
        decision: "Denied",
        reason: `Denied: Below required level (need ${roomConf.minAccessLevel})`,
      };
    }

    if (t < roomConf.open || t > roomConf.close) {
      return {
        ...emp,
        decision: "Denied",
        reason: `Denied: Room closed (${room} open ${minutesToString(roomConf.open)}-${minutesToString(roomConf.close)})`,
      };
    }

    const key = `${id}::${room}`;
    const last = lastGrantByEmployeeRoom.get(key);
    if (typeof last === "number") {
      const diff = t - last;
      if (diff < roomConf.cooldownMinutes) {
        const wait = roomConf.cooldownMinutes - diff;
        return {
          ...emp,
          decision: "Denied",
          reason: `Denied: Cooldown active, wait ${wait} min`,
        };
      }
    }

    // Granted
    lastGrantByEmployeeRoom.set(key, t);
    return {
      ...emp,
      decision: "Granted",
      reason: `Access granted to ${room}`,
    };
  });

  return results;
}

function minutesToString(total) {
  const hh = Math.floor(total / 60)
    .toString()
    .padStart(2, "0");
  const mm = (total % 60).toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

export const ROOMS_RULES = ROOMS;


