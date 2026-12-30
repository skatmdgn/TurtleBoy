using UnityEngine;
using UnityEngine.UI;

public class InvertBtCon : MonoBehaviour
{
    public OpSoundManager sm;
    private Toggle tg;
    private Text txt;
    
    private bool onStart;

    private void Start()
    {
        tg = GetComponent<Toggle>();
        txt = transform.GetChild(1).GetComponent<Text>();

        DefaultSet();
        CngTxt();

        Setting.set.DefaultTxt += DefaultSet;
        Setting.set.CngTxt += CngTxt;
    }

    public void TgClk()
    {
        if (!onStart)
        {
            if (tg.isOn)
                Setting.set.axis[Setting.set.GetAxisIndexName(name)].invert = -1;
            else if (!tg.isOn)
                Setting.set.axis[Setting.set.GetAxisIndexName(name)].invert = 1;

            Setting.set.SaveAxisSetting();
            sm.PlayClk();
        }
    }

    private void DefaultSet()
    {
        onStart = true;

        if (Setting.set.axis[Setting.set.GetAxisIndexName(name)].invert == -1 && !tg.isOn)
            tg.isOn = true;
        else if (Setting.set.axis[Setting.set.GetAxisIndexName(name)].invert == 1 && tg.isOn)
            tg.isOn = false;

        onStart = false;
    }

    private void CngTxt()
    {
        txt.font = Resources.Load<Font>("Fonts/" + Setting.set.lang[Setting.set.GetLangIndexName()].font);
        txt.text = Setting.set.FindTxt("inv");
    }

    public void PlayCursor()
    {
        if (tg.interactable)
            sm.PlayCursor();
    }
}
