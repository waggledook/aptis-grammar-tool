/* eslint-disable no-undef */

const assert = require("node:assert/strict");
const test = require("node:test");

const {
  getSeifAdminAccessStartDate,
  resolveSeifAdminSiteAccess,
} = require("../seif-admin-access-policy");

function automaticAccess({
  active = true,
  startDate = "2026-09-01",
  endDate = "2027-07-14",
} = {}) {
  return {
    active,
    startDate: active ? startDate : "",
    endDate: active ? endDate : "",
    indefinite: false,
  };
}

test("starts new access fourteen days before the course", () => {
  assert.equal(getSeifAdminAccessStartDate("2026-09-06", "2026-08-28"), "2026-08-23");
});

test("uses today when an active request omits the course start", () => {
  assert.equal(getSeifAdminAccessStartDate("", "2026-08-28"), "2026-08-28");
});

test("preserves continuous automatic access when the renewal gap is one month", () => {
  const result = resolveSeifAdminSiteAccess({
    incomingSiteAccess: {
      seifhub: automaticAccess({startDate: "2026-09-16", endDate: "2027-07-14"}),
    },
    existingData: {
      siteAccess: {
        seifhub: automaticAccess({startDate: "2025-09-01", endDate: "2026-09-14"}),
      },
      externalSystems: {seifAdmin: {courseEndDate: "2026-08-31"}},
    },
    status: "active",
    courseStartDate: "2026-09-30",
    todayIsoDate: "2026-08-28",
  });

  assert.equal(result.seifhub.startDate, "2025-09-01");
  assert.equal(result.seifhub.endDate, "2027-07-14");
  assert.equal(result.seifhub.managedBy, "seifAdmin");
});

test("schedules automatic access when the contract gap is more than one month", () => {
  const result = resolveSeifAdminSiteAccess({
    incomingSiteAccess: {
      seifhub: automaticAccess({startDate: "2026-09-17", endDate: "2027-07-14"}),
    },
    existingData: {
      siteAccess: {
        seifhub: automaticAccess({startDate: "2025-09-01", endDate: "2026-09-14"}),
      },
      externalSystems: {seifAdmin: {courseEndDate: "2026-08-31"}},
    },
    status: "active",
    courseStartDate: "2026-10-01",
    todayIsoDate: "2026-08-28",
  });

  assert.equal(result.seifhub.startDate, "2026-09-17");
});

test("a corrected course start replaces a stale future Hub start alongside active exam access", () => {
  const incomingAccess = automaticAccess({
    startDate: "2026-11-10",
    endDate: "2027-01-01",
  });
  const existingData = {
    siteAccess: {
      seifhub: {
        ...incomingAccess,
        startDate: "2026-12-29",
        managedBy: "seifAdmin",
      },
      aptisTrainer: {...incomingAccess, managedBy: "seifAdmin"},
    },
    externalSystems: {
      seifAdmin: {
        courseStartDate: "2026-11-24",
        courseEndDate: "2026-12-18",
      },
    },
  };

  for (const status of ["active", "completed"]) {
    const args = {
      incomingSiteAccess: {seifhub: incomingAccess, aptisTrainer: incomingAccess},
      existingData,
      status,
      courseStartDate: "2026-11-24",
      todayIsoDate: "2026-11-25",
    };
    const result = resolveSeifAdminSiteAccess(args);
    assert.equal(result.seifhub.startDate, "2026-11-10");
    assert.equal(result.aptisTrainer.startDate, "2026-11-10");
    assert.equal(result.seifhub.endDate, "2027-01-01");
    assert.equal(result.seifhub.managedBy, "seifAdmin");
    assert.deepEqual(resolveSeifAdminSiteAccess({
      ...args,
      existingData: {...existingData, siteAccess: result},
    }), result);
  }
});

test("a corrected future course keeps access scheduled for its new early-access date", () => {
  const result = resolveSeifAdminSiteAccess({
    incomingSiteAccess: {
      seifhub: automaticAccess({startDate: "2026-11-26"}),
    },
    existingData: {
      siteAccess: {
        seifhub: {
          ...automaticAccess({startDate: "2026-12-29"}),
          managedBy: "seifAdmin",
        },
      },
      externalSystems: {seifAdmin: {courseEndDate: "2026-12-18"}},
    },
    status: "active",
    courseStartDate: "2026-12-10",
    todayIsoDate: "2026-11-25",
  });

  assert.equal(result.seifhub.startDate, "2026-11-26");
});

test("omitting the course start replaces a future automatic start with today", () => {
  for (const accessKey of ["seifhub", "aptisTrainer", "ote"]) {
    const result = resolveSeifAdminSiteAccess({
      incomingSiteAccess: {
        [accessKey]: automaticAccess({startDate: "2026-11-25"}),
      },
      existingData: {
        siteAccess: {
          [accessKey]: {
            ...automaticAccess({startDate: "2026-12-29"}),
            managedBy: "seifAdmin",
          },
        },
      },
      status: "active",
      courseStartDate: "",
      todayIsoDate: "2026-11-25",
    });

    assert.equal(result[accessKey].startDate, "2026-11-25");
  }
});

test("a manual future Hub start stays protected when exam access begins earlier", () => {
  const manualAccess = {
    ...automaticAccess({startDate: "2026-12-29"}),
    managedBy: "manual",
  };
  const result = resolveSeifAdminSiteAccess({
    incomingSiteAccess: {
      seifhub: automaticAccess({startDate: "2026-11-10"}),
      aptisTrainer: automaticAccess({startDate: "2026-11-10"}),
    },
    existingData: {siteAccess: {seifhub: manualAccess}},
    status: "active",
    courseStartDate: "2026-11-24",
    todayIsoDate: "2026-11-25",
  });

  assert.deepEqual(result.seifhub, manualAccess);
  assert.equal(result.aptisTrainer.startDate, "2026-11-10");
});

test("renewal boundaries preserve open access and recalculate unopened or expired access", () => {
  const scenarios = [
    {
      label: "access beginning today remains continuous",
      startDate: "2026-11-25", endDate: "2026-12-31",
      courseStartDate: "2027-01-15", expectedStart: "2026-11-25",
    },
    {
      label: "expired access follows the new course",
      startDate: "2026-11-01", endDate: "2026-11-24",
      courseStartDate: "2026-12-01", expectedStart: "2026-11-17",
    },
    {
      label: "postponed courses do not retain earlier unopened access",
      startDate: "2026-12-29", endDate: "2027-01-01",
      courseStartDate: "2027-01-20", expectedStart: "2027-01-06",
    },
    {
      label: "omitting a course start keeps access that has already begun",
      startDate: "2026-11-01", endDate: "2026-12-31",
      courseStartDate: "", expectedStart: "2026-11-01",
    },
  ];

  for (const scenario of scenarios) {
    for (const accessKey of ["seifhub", "aptisTrainer", "ote"]) {
      const result = resolveSeifAdminSiteAccess({
        incomingSiteAccess: {
          [accessKey]: automaticAccess({
            startDate: getSeifAdminAccessStartDate(scenario.courseStartDate, "2026-11-25"),
            endDate: "2027-07-14",
          }),
        },
        existingData: {
          siteAccess: {
            [accessKey]: {
              ...automaticAccess(scenario),
              managedBy: "seifAdmin",
            },
          },
          externalSystems: {seifAdmin: {courseEndDate: scenario.endDate}},
        },
        status: "active",
        courseStartDate: scenario.courseStartDate,
        todayIsoDate: "2026-11-25",
      });

      assert.equal(result[accessKey].startDate, scenario.expectedStart, scenario.label);
      assert.equal(result[accessKey].endDate, "2027-07-14");
      assert.equal(result[accessKey].active, true);
      assert.equal(result[accessKey].managedBy, "seifAdmin");
    }
  }
});

test("ordinary sync preserves a protected manual app entry", () => {
  const manualAccess = {
    active: true,
    startDate: "2026-08-01",
    endDate: "2026-12-31",
    indefinite: false,
    managedBy: "manual",
  };
  const result = resolveSeifAdminSiteAccess({
    incomingSiteAccess: {aptisTrainer: automaticAccess({endDate: "2027-07-14"})},
    existingData: {siteAccess: {aptisTrainer: manualAccess}},
    status: "active",
    courseStartDate: "2026-09-01",
    todayIsoDate: "2026-08-28",
  });

  assert.deepEqual(result.aptisTrainer, {
    ...manualAccess,
    endDate: "2027-07-14",
  });
});

test("a school sync cannot shorten a manual expiry or re-enable a manual revocation", () => {
  const manualAccess = {
    active: true,
    startDate: "2026-08-01",
    endDate: "2027-12-31",
    indefinite: false,
    managedBy: "manual",
  };
  const unchanged = resolveSeifAdminSiteAccess({
    incomingSiteAccess: {aptisTrainer: automaticAccess({endDate: "2027-07-14"})},
    existingData: {siteAccess: {aptisTrainer: manualAccess}},
    status: "active",
    courseStartDate: "2026-09-01",
    todayIsoDate: "2026-08-28",
  });
  assert.deepEqual(unchanged.aptisTrainer, manualAccess);

  const manuallyRevoked = {
    active: false,
    startDate: "",
    endDate: "",
    indefinite: false,
    managedBy: "manual",
  };
  const revokedResult = resolveSeifAdminSiteAccess({
    incomingSiteAccess: {aptisTrainer: automaticAccess()},
    existingData: {siteAccess: {aptisTrainer: manuallyRevoked}},
    status: "active",
    courseStartDate: "2026-09-01",
    todayIsoDate: "2026-08-28",
  });
  assert.deepEqual(revokedResult.aptisTrainer, manuallyRevoked);
});

test("legacy indefinite access is protected", () => {
  const legacyManualAccess = {
    active: true,
    startDate: "2026-01-01",
    endDate: "",
    indefinite: true,
  };
  const result = resolveSeifAdminSiteAccess({
    incomingSiteAccess: {ote: automaticAccess({active: false})},
    existingData: {siteAccess: {ote: legacyManualAccess}},
    status: "completed",
    courseStartDate: "2026-09-01",
    todayIsoDate: "2026-08-28",
  });

  assert.deepEqual(result.ote, legacyManualAccess);
});

test("legacy dated access that differs from the last sync is protected", () => {
  const legacyManualAccess = {
    active: true,
    startDate: "2026-08-01",
    endDate: "2026-12-31",
    indefinite: false,
  };
  const result = resolveSeifAdminSiteAccess({
    incomingSiteAccess: {aptisTrainer: automaticAccess({active: false})},
    existingData: {
      siteAccess: {aptisTrainer: legacyManualAccess},
      externalSystems: {
        seifAdmin: {
          status: "active",
          courseStartDate: "2026-09-01",
          courseEndDate: "2027-06-30",
          accessEndDate: "2027-07-14",
        },
      },
    },
    status: "active",
    courseStartDate: "2026-09-01",
    todayIsoDate: "2026-08-28",
  });

  assert.deepEqual(result.aptisTrainer, legacyManualAccess);
});

test("explicit cancellation preserves protected manual access for admin review", () => {
  const result = resolveSeifAdminSiteAccess({
    incomingSiteAccess: {ote: automaticAccess({active: false})},
    existingData: {
      siteAccess: {
        ote: {
          active: true,
          startDate: "2026-01-01",
          endDate: "",
          indefinite: true,
          managedBy: "manual",
        },
      },
    },
    status: "cancelled",
    courseStartDate: "",
    todayIsoDate: "2026-08-28",
    cancellationDate: "2026-08-28",
  });

  assert.deepEqual(result.ote, {
    active: true,
    startDate: "2026-01-01",
    endDate: "",
    indefinite: true,
    managedBy: "manual",
  });
});

test("cancellation does not extend an earlier expiry and repeated syncs do not reset the cutoff", () => {
  const existingAccess = {
    active: true,
    startDate: "2026-01-01",
    endDate: "2026-09-05",
    indefinite: false,
    managedBy: "seifAdmin",
  };
  const capped = resolveSeifAdminSiteAccess({
    incomingSiteAccess: {seifhub: automaticAccess({active: false})},
    existingData: {siteAccess: {seifhub: existingAccess}},
    status: "cancelled",
    courseStartDate: "",
    todayIsoDate: "2026-08-28",
    cancellationDate: "2026-08-28",
  });
  assert.equal(capped.seifhub.endDate, "2026-09-05");

  const expired = resolveSeifAdminSiteAccess({
    incomingSiteAccess: {seifhub: automaticAccess({active: false})},
    existingData: {siteAccess: {seifhub: existingAccess}},
    status: "cancelled",
    courseStartDate: "",
    todayIsoDate: "2026-09-12",
    cancellationDate: "2026-08-28",
  });
  assert.equal(expired.seifhub.active, false);
});
