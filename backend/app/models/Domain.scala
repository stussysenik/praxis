package models

import play.api.libs.json._

case class Choice(id: String, label: String)
case class ParamSpec(name: String, min: Double, max: Double, step: Double, init: Double)
case class TestCase(id: String, name: String, call: String, expected: JsValue)
case class Block(
  kind: String, id: String,
  md: Option[String] = None, conceptId: Option[String] = None,
  prompt: Option[String] = None, choices: Option[Seq[Choice]] = None,
  answer: Option[String] = None, explain: Option[String] = None,
  expr: Option[String] = None, params: Option[Seq[ParamSpec]] = None,
  domain: Option[Seq[Double]] = None, starter: Option[String] = None,
  tests: Option[Seq[TestCase]] = None, lang: Option[String] = None,
)
case class Lesson(id: String, title: String, blocks: Seq[Block], conceptIds: Seq[String])
case class Progress(lessonId: String, completedBlockIds: Seq[String], mastery: Map[String, Double])
case class Card(conceptId: String, due: Long, stability: Double, difficulty: Double, reps: Int, lastReview: Long)
case class ReviewReq(conceptId: String, grade: Int)

object Domain {
  implicit val choiceF: OFormat[Choice] = Json.format[Choice]
  implicit val paramF: OFormat[ParamSpec] = Json.format[ParamSpec]
  implicit val testF: OFormat[TestCase] = Json.format[TestCase]
  implicit val blockF: OFormat[Block] = Json.format[Block]
  implicit val lessonF: OFormat[Lesson] = Json.format[Lesson]
  implicit val progressF: OFormat[Progress] = Json.format[Progress]
  implicit val cardF: OFormat[Card] = Json.format[Card]
  implicit val reviewF: OFormat[ReviewReq] = Json.format[ReviewReq]
}
