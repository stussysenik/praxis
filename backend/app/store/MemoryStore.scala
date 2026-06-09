package store

import models._
import play.api.libs.json.Json
import javax.inject.Singleton
import scala.collection.concurrent.TrieMap

@Singleton
class MemoryStore {
  private val DAY = 86400000L
  private val progress = TrieMap.empty[String, Progress]
  private val cards = TrieMap.empty[String, Card]

  val lessons: Seq[Lesson] = Seq(
    Lesson(
      id = "rendering-path-1",
      title = "The Rendering Path — Frames, Functions, Paths",
      conceptIds = Seq("frame-budget", "sampling", "pure-render"),
      blocks = Seq(
        Block(kind = "prose", id = "p-intro", md = Some("# The Rendering Path\n\nA screen at 60fps gives you a **16.7ms** budget per frame.")),
        Block(kind = "quiz", id = "q-budget", conceptId = Some("frame-budget"),
          prompt = Some("At 60fps, roughly how long is one frame?"),
          choices = Some(Seq(Choice("a", "1 ms"), Choice("b", "16 ms"), Choice("c", "100 ms"), Choice("d", "1 s"))),
          answer = Some("b"), explain = Some("1000ms / 60 ≈ 16.7ms.")),
        Block(kind = "graph", id = "g-sine", expr = Some("sin(x) + a"),
          params = Some(Seq(ParamSpec("a", -2, 2, 0.1, 0))), domain = Some(Seq(-6.283, 6.283))),
        Block(kind = "playground", id = "pg-sample", conceptId = Some("sampling"), lang = Some("js"),
          starter = Some("function sample(lo, hi, n) {\n  // your code here\n}\n__exports = { sample }"),
          tests = Some(Seq(
            TestCase("t1", "endpoints", "sample(0, 10, 2)", Json.arr(0, 10)),
            TestCase("t2", "midpoint", "sample(0, 10, 3)", Json.arr(0, 5, 10)),
            TestCase("t3", "count", "sample(0, 1, 5).length", Json.toJson(5)),
          ))),
      ),
    )
  )

  def listLessons: Seq[Lesson] = lessons
  def getLesson(id: String): Option[Lesson] = lessons.find(_.id == id)
  def listProgress: Seq[Progress] = progress.values.toSeq
  def upsertProgress(p: Progress): Unit = progress.update(p.lessonId, p)

  // FSRS mirror of frontend/src/domain/srs/fsrs.ts — keep the two in sync.
  def review(conceptId: String, grade: Int, now: Long): Card = {
    val prev = cards.getOrElse(conceptId, Card(conceptId, 0, 0, 5, 0, 0))
    val first = prev.reps == 0
    val ddelta = grade match { case 1 => 1.2; case 2 => 0.4; case 3 => 0.0; case _ => -0.6 }
    val difficulty = math.min(10, math.max(1, prev.difficulty + ddelta))
    val stability =
      if (grade == 1) math.max(0.5, prev.stability * 0.4)
      else if (first) grade match { case 2 => 0.6; case 3 => 1.2; case _ => 2.6 }
      else {
        val boost = grade match { case 2 => 1.1; case 3 => 1.5; case _ => 2.1 }
        val diffFactor = 1 + (10 - difficulty) / 18
        prev.stability * boost * diffFactor
      }
    val card = Card(conceptId, now + math.round(stability * DAY), stability, difficulty, prev.reps + 1, now)
    cards.update(conceptId, card)
    card
  }
}
