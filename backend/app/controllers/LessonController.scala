package controllers

import javax.inject._
import play.api.mvc._
import play.api.libs.json.Json
import store.MemoryStore
import models.Domain._

@Singleton
class LessonController @Inject() (cc: ControllerComponents, store: MemoryStore) extends AbstractController(cc) {
  def list = Action { Ok(Json.toJson(store.listLessons)) }
  def get(id: String) = Action {
    store.getLesson(id).map(l => Ok(Json.toJson(l))).getOrElse(NotFound)
  }
}
