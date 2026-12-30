using System.Collections;
using UnityEngine;
using UnityEngine.UI;

public class PadCheck : MonoBehaviour
{
    public OpSoundManager sm;

    public GameObject UdOff;
    public GameObject UdOn;
    public GameObject LrOff;
    public GameObject LrOn;

    public Button padCheckBt;
    private Text padCheckTxt;

    private void Start()
    {
        padCheckTxt = padCheckBt.transform.GetChild(0).GetComponentInChildren<Text>();

        if (Setting.set.um.onPad)
            CngKeySettingObj();

        CngTxtFont();

        Setting.set.CngTxt += CngTxtFont;
    }

    public void CheckPad()
    {
        if (!Setting.set.um.onPad)
            Setting.set.um.onPad = true;
        else
            Setting.set.um.onPad = false;

        CngKeySettingObj();
        Setting.set.SaveUserSetting();
        CngTxt();
        sm.PlayClk();
    }

    private void CngTxtFont()
    {
        padCheckTxt.font = Resources.Load<Font>("Fonts/" + Setting.set.lang[Setting.set.GetLangIndexName()].font);
        CngTxt();
    }

    private void CngTxt()
    {
        padCheckTxt.text = Setting.set.FindTxt("pd" + Setting.set.um.onPad);
    }

    private void CngKeySettingObj()
    {
        UdOff.SetActive(!UdOff.activeSelf);
        UdOn.SetActive(!UdOn.activeSelf);
        LrOff.SetActive(!LrOff.activeSelf);
        LrOn.SetActive(!LrOn.activeSelf);

        if (Setting.set.DefaultBt != null)
            Setting.set.DefaultBt();
    }

    public void PlayCursor()
    {
        if (padCheckBt.interactable)
            sm.PlayCursor();
    }
}
