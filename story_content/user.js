window.InitUserScripts = function()
{
var player = GetPlayer();
var object = player.object;
var once = player.once;
var addToTimeline = player.addToTimeline;
var setVar = player.SetVar;
var getVar = player.GetVar;
var update = player.update;
var pointerX = player.pointerX;
var pointerY = player.pointerY;
var showPointer = player.showPointer;
var hidePointer = player.hidePointer;
var slideWidth = player.slideWidth;
var slideHeight = player.slideHeight;
window.Script1 = function()
{
  var player = GetPlayer();
var email = player.GetVar("UserEmail");
// Check if the email contains "@" and ".com"
if (email.includes("@") && email.includes(".com")) {
    player.SetVar("EmailValid", true);
} else {
    player.SetVar("EmailValid", false);
}

}

window.Script2 = function()
{
  var player = GetPlayer();

// Moodle SCORM exposes learner ID / username
var learnerId = "";

if (typeof pipwerks !== "undefined" &&
    pipwerks.SCORM &&
    pipwerks.SCORM.data &&
    pipwerks.SCORM.data.cmi &&
    pipwerks.SCORM.data.cmi.learner_id) {

  learnerId = pipwerks.SCORM.data.cmi.learner_id;
}

// Fallback for older SCORM versions
if (!learnerId && pipwerks.SCORM.data.cmi.core) {
  learnerId = pipwerks.SCORM.data.cmi.core.student_id;
}

// Set Storyline variable
if (learnerId) {
  player.SetVar("LearnerEmail", learnerId);
}

}

window.Script3 = function()
{
  var player = GetPlayer();
var USER_EMAIL = player.GetVar("UserEmail");

// ==============================
// CONFIG
// ==============================
var EMAIL_TO = "";
var EMAIL_CC = "";

// ==============================
// Load Poppins font
// ==============================
if (!document.getElementById("poppins-font")) {
  var font = document.createElement("link");
  font.id = "poppins-font";
  font.rel = "stylesheet";
  font.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap";
  document.head.appendChild(font);
}

// ==============================
// FIX STORYLINE CLICK BLOCKING
// ==============================
if (!document.getElementById("storyline-click-fix")) {
  var fix = document.createElement("style");
  fix.id = "storyline-click-fix";
  fix.innerHTML = `
    [data-acc-text="RecommendedLinks"],
    [data-acc-text="RecommendedLinks"] * {
      pointer-events: auto !important;
      cursor: pointer !important;
    }
  `;
  document.head.appendChild(fix);
}

// ==============================
// RECOMMENDATION RULES
// ==============================
var rules = [
  { questions:["Q1"], links:[{ text:"Course in Payroll Processing", url:"https://www.udemy.com/course/payroll-processing-an-introduction"}]},
  { questions:["Q2"], links:[{ text:"Course in Leave & Attendence management", url:"https://www.udemy.com/course/leave-and-attendance-management-in-india-for-beginners/"}]},
  { questions:["Q3"], links:[{ text:"Course in Employee Onboarding Process", url:"https://www.udemy.com/course/employee-onboarding-in-india-for-beginners"}]},
  { questions:["Q5"], links:[{ text:"Course in HR Analytics", url:"https://www.udemy.com/course/hr-analytics-course/"}]},
  { questions:["Q4"], links:[{ text:"Course in Performance Management System", url:"https://www.udemy.com/course/performance-management-system-n/"}]}
];

// ==============================
// BUILD CONTENT + MESSAGE TEXT
// ==============================
var html = "<div>";
var messageText =
  "Hi,\n\n" +
  "Based on your assessment, here is your personalized growth map:\n\n";

var count = 1;
var anyIncorrect = false;

rules.forEach(function(rule){
  if (rule.questions.some(q => player.GetVar(q) === true)) {
    anyIncorrect = true;
    rule.links.forEach(function(link){
      html +=
        "<div style='margin-bottom:12px;font-family:Poppins,Arial,sans-serif;'>" +
          "<span style='font-weight:700;margin-right:6px;'>" + count + ".</span>" +
          "<a href='"+link.url+"' target='_blank' style='color:#0066cc;text-decoration:underline;font-weight:600;'>" +
            link.text +
          "</a>" +
        "</div>";

      messageText += count + ". " + link.text + "\n" + link.url + "\n\n";
      count++;
    });
  }
});

// ALL CORRECT → SHOW ALL LINKS
if (!anyIncorrect) {
  rules.forEach(function(rule){
    rule.links.forEach(function(link){
      html +=
        "<div style='margin-bottom:12px;font-family:Poppins,Arial,sans-serif;'>" +
          "<span style='font-weight:700;margin-right:6px;'>" + count + ".</span>" +
          "<a href='"+link.url+"' target='_blank' style='color:#0066cc;text-decoration:underline;font-weight:600;'>" +
            link.text +
          "</a>" +
        "</div>";

      messageText += count + ". " + link.text + "\n" + link.url + "\n\n";
      count++;
    });
  });
}

messageText += "Happy learning!";

// ==============================
// GMAIL COMPOSE URL
// ==============================
var gmailComposeUrl =
  "https://mail.google.com/mail/?view=cm&fs=1" +
  "&to=" + encodeURIComponent(USER_EMAIL || EMAIL_TO || "") +
  "&cc=" + encodeURIComponent(EMAIL_CC || "") +
  "&su=" + encodeURIComponent("Your Personalized Learning Plan") +
  "&body=" + encodeURIComponent(messageText);

// ==============================
// WHATSAPP URL
// ==============================
var whatsappUrl =
  "https://wa.me/?text=" + encodeURIComponent(messageText);

// ==============================
// BUTTONS (EMAIL + WHATSAPP)
// ==============================
html +=
  "<div style='margin-top:20px;text-align:left;'>" +
    "<div style='display:inline-flex;gap:16px;flex-wrap:wrap;justify-content:center;'>" +

      "<a href='" + gmailComposeUrl + "' target='_blank' " +
         "style='background:#8900C4;color:#fff;text-decoration:none;border-radius:6px;padding:10px 24px;font-family:Poppins,Arial,sans-serif;font-weight:500;font-size:16px;'>" +
        "Email My Growth Map" +
      "</a>" +

      "<a href='" + whatsappUrl + "' target='_blank' " +
         "style='background:#25D366;color:#fff;text-decoration:none;border-radius:6px;padding:10px 24px;font-family:Poppins,Arial,sans-serif;font-weight:500;font-size:16px;'>" +
        "WhatsApp My Growth Map" +
      "</a>" +

    "</div>" +
  "</div>";

html += "</div>";

// ==============================
// INJECT INTO STORYLINE
// ==============================
var containers = document.querySelectorAll("[data-acc-text='RecommendedLinks'] div");
if (containers.length > 0) {
  containers[containers.length - 1].innerHTML = html;
}

}

};
